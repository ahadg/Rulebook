import { Pressable, StyleSheet, View } from 'react-native';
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
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useRulebook } from '@/providers/rulebook-provider';

export default function SessionScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { selectedGame, history, lastAnswer, quickPrompts } = useRulebook();
  const recentForGame = history.filter((item) => item.gameId === selectedGame.id).slice(0, 4);

  return (
    <RulebookScreen>
      <Panel tone="ink">
        <View style={styles.topHeader}>
          <View style={styles.topCopy}>
            <ThemedText type="eyebrow" style={{ color: theme.accentContrast }}>
              Session
            </ThemedText>
            <ThemedText type="title" style={{ color: theme.accentContrast }}>
              {selectedGame.name} game night
            </ThemedText>
            <ThemedText type="default" style={{ color: theme.accentContrast }}>
              A table-centered view for active play, quick rulings, and repeated edge cases.
            </ThemedText>
          </View>
          <Pill label="Dispute mode ready" tone="accent" />
        </View>

        <View style={styles.metricRow}>
          <MetricCard label="Tonight's game" value={selectedGame.name} caption={selectedGame.genre} />
          <MetricCard label="Common tension" value={selectedGame.rulebookFocus} caption="Likely debate axis" />
          <MetricCard label="Recent rulings" value={`${recentForGame.length}`} caption="Tracked for this game" />
        </View>
      </Panel>

      <View style={styles.columns}>
        <Panel style={styles.leftColumn}>
          <SectionHeader
            eyebrow="Table state"
            title="Keep the room moving"
            caption="The app’s job is to help the group decide fast, cite the source, and continue the round."
          />

          <View style={styles.stepStack}>
            <View style={[styles.stepCard, { backgroundColor: theme.surfaceMuted }]}>
              <ThemedText type="eyebrow" themeColor="textSecondary">
                01
              </ThemedText>
              <ThemedText type="smallBold">Ask the exact question</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Keep it literal. “Can I do X if Y already happened?” produces the cleanest ruling.
              </ThemedText>
            </View>

            <View style={[styles.stepCard, { backgroundColor: theme.surfaceMuted }]}>
              <ThemedText type="eyebrow" themeColor="textSecondary">
                02
              </ThemedText>
              <ThemedText type="smallBold">Read out the citation</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                The citation block is what turns the answer from “AI opinion” into a trusted table call.
              </ThemedText>
            </View>

            <View style={[styles.stepCard, { backgroundColor: theme.surfaceMuted }]}>
              <ThemedText type="eyebrow" themeColor="textSecondary">
                03
              </ThemedText>
              <ThemedText type="smallBold">Log the ruling</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Repeated arguments should become one-tap recalls the next time this game hits the table.
              </ThemedText>
            </View>
          </View>

          <Pressable onPress={() => router.push('/')} style={({ pressed }) => pressed && styles.pressed}>
            <View style={[styles.returnButton, { backgroundColor: theme.accent }]}>
              <ThemedText type="smallBold" style={{ color: theme.accentContrast }}>
                Ask another question
              </ThemedText>
            </View>
          </Pressable>
        </Panel>

        <Panel tone="accent" style={styles.rightColumn}>
          <SectionHeader
            eyebrow="Live feed"
            title={lastAnswer ? lastAnswer.question : 'No ruling yet'}
            caption={lastAnswer ? 'Most recent answer shown first' : 'Ask a question to begin'}
            action={lastAnswer ? <VerdictPill verdict={lastAnswer.verdict} /> : undefined}
          />

          {recentForGame.length === 0 ? (
            <ThemedText type="default">No rulings have been logged for this game yet.</ThemedText>
          ) : (
            recentForGame.map((item) => (
              <View
                key={item.id}
                style={[
                  styles.timelineItem,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.borderStrong,
                  },
                ]}>
                <View style={styles.timelineHeader}>
                  <VerdictPill verdict={item.verdict} />
                  <ThemedText type="small" themeColor="textSecondary">
                    {new Date(item.createdAt).toLocaleTimeString([], {
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </ThemedText>
                </View>
                <ThemedText type="smallBold">{item.question}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {item.citation.title} · {item.citation.section}
                </ThemedText>
              </View>
            ))
          )}

          <View style={styles.promptRack}>
            {quickPrompts.slice(0, 2).map((prompt) => (
              <View key={prompt} style={[styles.promptCard, { borderColor: theme.borderStrong }]}>
                <ThemedText type="smallBold">{prompt}</ThemedText>
              </View>
            ))}
          </View>
        </Panel>
      </View>
    </RulebookScreen>
  );
}

const styles = StyleSheet.create({
  metricRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  topCopy: {
    flex: 1,
    gap: 6,
    minWidth: 260,
  },
  columns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  leftColumn: {
    flex: 1,
    minWidth: 300,
  },
  rightColumn: {
    flex: 1,
    minWidth: 300,
  },
  stepStack: {
    gap: Spacing.two,
  },
  stepCard: {
    borderRadius: Radius.three,
    padding: Spacing.three,
    gap: 6,
  },
  returnButton: {
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  timelineItem: {
    borderWidth: 1,
    borderRadius: Radius.three,
    padding: Spacing.three,
    gap: 8,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  promptRack: {
    gap: Spacing.two,
  },
  promptCard: {
    borderWidth: 1,
    borderRadius: Radius.three,
    padding: Spacing.three,
  },
  pressed: {
    opacity: 0.76,
  },
});
