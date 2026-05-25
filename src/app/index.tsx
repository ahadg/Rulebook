import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';

import {
  MetricCard,
  Panel,
  Pill,
  RulebookScreen,
  SectionHeader,
  VerdictPill,
} from '@/components/rulebook/ui';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useRulebook } from '@/providers/rulebook-provider';

export default function AskScreen() {
  const theme = useTheme();
  const router = useRouter();
  const {
    connectionMode,
    selectedGame,
    games,
    history,
    lastAnswer,
    quickPrompts,
    isAnswering,
    isListening,
    selectGame,
    askRule,
    toggleListening,
  } = useRulebook();
  const [question, setQuestion] = useState(quickPrompts[0] ?? '');

  useEffect(() => {
    setQuestion(quickPrompts[0] ?? '');
  }, [quickPrompts]);

  const recentForGame = history.filter((item) => item.gameId === selectedGame.id);

  async function handleAsk() {
    const trimmed = question.trim();

    if (!trimmed || isAnswering) {
      return;
    }

    await askRule(trimmed);
  }

  return (
    <RulebookScreen>
      <Panel tone="ink" style={styles.heroPanel}>
        <View style={styles.heroHeader}>
          <View style={styles.heroPills}>
            <Pill label="Tonight's Referee" tone="accent" />
            <Pill
              label={
                connectionMode === 'connected'
                  ? 'Live backend'
                  : connectionMode === 'loading'
                    ? 'Connecting'
                    : 'Fallback mode'
              }
              tone={
                connectionMode === 'connected'
                  ? 'success'
                  : connectionMode === 'loading'
                    ? 'accent'
                    : 'danger'
              }
            />
          </View>
          <Pressable onPress={() => router.push('/games')} style={({ pressed }) => pressed && styles.pressed}>
            <View style={[styles.inlineButton, { borderColor: theme.borderStrong }]}>
              <ThemedText type="smallBold" style={{ color: theme.accentContrast }}>
                Browse library
              </ThemedText>
            </View>
          </Pressable>
        </View>

        <ThemedText type="hero" style={{ color: theme.accentContrast }}>
          End the rule argument{'\n'}before the table cools off.
        </ThemedText>

        <ThemedText
          type="default"
          style={{
            color: theme.accentContrast,
            maxWidth: 720,
          }}>
          Ask one rules question in plain English. Rulebook answers with a verdict, plain-language
          explanation, and a citation you can read out loud in seconds.
        </ThemedText>

        <View style={styles.metricRow}>
          <MetricCard label="Active game" value={selectedGame.name} caption={selectedGame.hook} />
          <MetricCard
            label="Questions tonight"
            value={`${recentForGame.length}`}
            caption="Current table rulings"
          />
          <MetricCard
            label="Indexed sources"
            value={`${selectedGame.ruleSourceCount ?? 0}`}
            caption="Rule files or pasted sections"
          />
        </View>
      </Panel>

      <View style={styles.primaryGrid}>
        <Panel style={styles.askPanel}>
          <SectionHeader
            eyebrow="Ask"
            title={`Question for ${selectedGame.name}`}
            caption={selectedGame.rulebookFocus}
            action={<Pill label={selectedGame.complexity} />}
          />

          <View style={styles.gamePickerRow}>
            {games.slice(0, 4).map((game) => {
              const isActive = game.id === selectedGame.id;
              return (
                <Pressable
                  key={game.id}
                  onPress={() => selectGame(game.id)}
                  style={({ pressed }) => [styles.quickGameButton, pressed && styles.pressed]}>
                  <View
                    style={[
                      styles.quickGameChip,
                      {
                        backgroundColor: isActive ? game.palette.accentSoft : theme.surfaceMuted,
                        borderColor: isActive ? game.palette.accent : theme.border,
                      },
                    ]}>
                    <ThemedText
                      type="smallBold"
                      style={{
                        color: isActive ? game.palette.ink : theme.text,
                      }}>
                      {game.name}
                    </ThemedText>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View
            style={[
              styles.inputShell,
              {
                borderColor: theme.borderStrong,
                backgroundColor: theme.surfaceMuted,
              },
            ]}>
            <ThemedText type="eyebrow" themeColor="textSecondary">
              Type the exact table argument
            </ThemedText>
            <TextInput
              multiline
              value={question}
              onChangeText={setQuestion}
              placeholder="Example: Can I build a road through another player's settlement?"
              placeholderTextColor={theme.textSecondary}
              style={[
                styles.input,
                {
                  color: theme.text,
                },
              ]}
            />

            <View style={styles.actionRow}>
              <Pressable onPress={toggleListening} style={({ pressed }) => pressed && styles.pressed}>
                <View
                  style={[
                    styles.voiceButton,
                    {
                      backgroundColor: isListening ? theme.accent : theme.surface,
                      borderColor: isListening ? theme.accent : theme.border,
                    },
                  ]}>
                  <ThemedText
                    type="smallBold"
                    style={{
                      color: isListening ? theme.accentContrast : theme.text,
                    }}>
                    {isListening ? 'Listening...' : 'Voice mode'}
                  </ThemedText>
                </View>
              </Pressable>

              <Pressable onPress={handleAsk} style={({ pressed }) => pressed && styles.pressed}>
                <View style={[styles.submitButton, { backgroundColor: theme.accent }]}>
                  <ThemedText type="smallBold" style={{ color: theme.accentContrast }}>
                    {isAnswering ? 'Checking rule...' : 'Ask Rulebook'}
                  </ThemedText>
                </View>
              </Pressable>
            </View>
          </View>

          <View style={styles.promptWrap}>
            {quickPrompts.map((prompt) => (
              <Pressable key={prompt} onPress={() => setQuestion(prompt)} style={({ pressed }) => pressed && styles.pressed}>
                <View style={[styles.promptChip, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
                  <ThemedText type="small">{prompt}</ThemedText>
                </View>
              </Pressable>
            ))}
          </View>
        </Panel>

        <Panel tone="accent" style={styles.sidebarPanel}>
          <SectionHeader
            eyebrow="Live answer"
            title={lastAnswer ? lastAnswer.shortAnswer : 'Ask the first question'}
            caption={lastAnswer ? 'Generated from the current game rules set' : 'Waiting for input'}
            action={lastAnswer ? <VerdictPill verdict={lastAnswer.verdict} /> : undefined}
          />

          {lastAnswer ? (
            <>
              <ThemedText type="default" style={styles.readableText}>
                {lastAnswer.explanation}
              </ThemedText>

              <View style={[styles.citationBox, { backgroundColor: theme.surface, borderColor: theme.borderStrong }]}>
                <ThemedText type="eyebrow" themeColor="textSecondary">
                  Citation
                </ThemedText>
                <ThemedText type="smallBold">{lastAnswer.citation.title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {lastAnswer.citation.section}
                </ThemedText>
                <ThemedText type="default" style={styles.readableText}>
                  {lastAnswer.citation.excerpt}
                </ThemedText>
              </View>

              <View style={styles.relatedWrap}>
                {lastAnswer.relatedQuestions.map((related) => (
                  <Pressable key={related} onPress={() => setQuestion(related)} style={({ pressed }) => pressed && styles.pressed}>
                    <View style={[styles.relatedChip, { borderColor: theme.borderStrong }]}>
                      <ThemedText type="smallBold">{related}</ThemedText>
                    </View>
                  </Pressable>
                ))}
              </View>
            </>
          ) : null}
        </Panel>
      </View>
    </RulebookScreen>
  );
}

const styles = StyleSheet.create({
  heroPanel: {
    gap: Spacing.three,
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  heroPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  inlineButton: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  metricRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  primaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    alignItems: 'stretch',
  },
  askPanel: {
    flex: 1.25,
    minWidth: 320,
  },
  sidebarPanel: {
    flex: 0.95,
    minWidth: 300,
  },
  gamePickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  quickGameButton: {
    borderRadius: Radius.pill,
  },
  quickGameChip: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  inputShell: {
    borderWidth: 1,
    borderRadius: Radius.four,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  input: {
    minHeight: 140,
    textAlignVertical: 'top',
    fontSize: 18,
    lineHeight: 28,
    fontFamily: Fonts.sans,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  voiceButton: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  submitButton: {
    borderRadius: Radius.pill,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  promptWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  promptChip: {
    borderWidth: 1,
    borderRadius: Radius.three,
    paddingHorizontal: 14,
    paddingVertical: 12,
    maxWidth: 360,
  },
  citationBox: {
    borderWidth: 1,
    borderRadius: Radius.three,
    padding: Spacing.three,
    gap: 6,
  },
  readableText: {
    lineHeight: 26,
  },
  relatedWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  relatedChip: {
    borderWidth: 1,
    borderRadius: Radius.three,
    paddingHorizontal: 14,
    paddingVertical: 12,
    maxWidth: 320,
  },
  pressed: {
    opacity: 0.76,
  },
});
