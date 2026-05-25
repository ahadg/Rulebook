import * as DocumentPicker from 'expo-document-picker';
import { useDeferredValue, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';

import { featuredCollections } from '@/data/mock-rulebook';
import { Panel, Pill, RulebookScreen, SectionHeader } from '@/components/rulebook/ui';
import { ThemedText } from '@/components/themed-text';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useRulebook } from '@/providers/rulebook-provider';
import type { Game } from '@/types/rulebook';

const filters = ['All', 'Light', 'Medium', 'Heavy'] as const;

export default function GamesScreen() {
  const theme = useTheme();
  const router = useRouter();
  const {
    apiBaseUrl,
    connectionMode,
    createCustomGame,
    games,
    refreshLibrary,
    selectedGame,
    selectGame,
    uploadRulebookFile,
    uploadRuleText,
  } = useRulebook();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof filters)[number]>('All');
  const [draftName, setDraftName] = useState('');
  const [draftHook, setDraftHook] = useState('');
  const [draftGenre, setDraftGenre] = useState('Custom');
  const [draftComplexity, setDraftComplexity] = useState<Game['complexity']>('Medium');
  const [draftPlayerCount, setDraftPlayerCount] = useState('');
  const [draftPlayTime, setDraftPlayTime] = useState('');
  const [draftFocus, setDraftFocus] = useState('');
  const [draftTags, setDraftTags] = useState('');
  const [draftRuleText, setDraftRuleText] = useState('');
  const [pickedAsset, setPickedAsset] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  const visibleGames = games.filter((game) => {
    const matchesQuery =
      deferredQuery.trim().length === 0 ||
      `${game.name} ${game.genre} ${game.tags.join(' ')} ${game.rulebookFocus}`
        .toLowerCase()
        .includes(deferredQuery.trim().toLowerCase());
    const matchesFilter = filter === 'All' || game.complexity === filter;

    return matchesQuery && matchesFilter;
  });

  async function handlePickFile() {
    const result = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      multiple: false,
      type: [
        'text/plain',
        'text/markdown',
        'application/json',
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ],
    });

    if (!result.canceled) {
      setPickedAsset(result.assets[0] ?? null);
      setFeedback(null);
    }
  }

  function resetComposer() {
    setDraftName('');
    setDraftHook('');
    setDraftGenre('Custom');
    setDraftComplexity('Medium');
    setDraftPlayerCount('');
    setDraftPlayTime('');
    setDraftFocus('');
    setDraftTags('');
    setDraftRuleText('');
    setPickedAsset(null);
  }

  async function handleCreateAndAttach() {
    if (!draftName.trim()) {
      setFeedback('Add a game name before creating a custom library entry.');
      return;
    }

    if (!draftRuleText.trim() && !pickedAsset) {
      setFeedback('Paste rule text or choose a rulebook file so the backend has something to index.');
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      const game = await createCustomGame({
        name: draftName.trim(),
        hook: draftHook.trim() || undefined,
        genre: draftGenre.trim() || undefined,
        complexity: draftComplexity,
        playTime: draftPlayTime.trim() || undefined,
        playerCount: draftPlayerCount.trim() || undefined,
        rulebookFocus: draftFocus.trim() || undefined,
        tags: draftTags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
      });

      if (draftRuleText.trim()) {
        await uploadRuleText(game.id, `${draftName.trim()} pasted rules`, draftRuleText.trim());
      }

      if (pickedAsset) {
        await uploadRulebookFile(game.id, pickedAsset, pickedAsset.name);
      }

      await refreshLibrary();
      setFeedback(`Created ${draftName.trim()} and attached its rules. You can ask it questions now.`);
      resetComposer();
      router.push('/');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Could not create that game.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleAttachToSelected() {
    if (!draftRuleText.trim() && !pickedAsset) {
      setFeedback('Paste rule text or choose a rulebook file before attaching anything.');
      return;
    }

    setIsSubmitting(true);
    setFeedback(null);

    try {
      if (draftRuleText.trim()) {
        await uploadRuleText(
          selectedGame.id,
          `${selectedGame.name} pasted rules`,
          draftRuleText.trim()
        );
      }

      if (pickedAsset) {
        await uploadRulebookFile(selectedGame.id, pickedAsset, pickedAsset.name);
      }

      await refreshLibrary();
      setFeedback(`Attached new rules to ${selectedGame.name}.`);
      setDraftRuleText('');
      setPickedAsset(null);
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Could not attach rules.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <RulebookScreen>
      <Panel tone="accent">
        <SectionHeader
          eyebrow="Library"
          title="Pick the game, then feed the backend the real rules"
          caption="The API now stores games and rule sources on disk, so the Ask tab can cite uploaded material."
          action={
            <Pill
              label={connectionMode === 'connected' ? 'Backend live' : connectionMode === 'loading' ? 'Connecting' : 'Fallback mode'}
              tone={connectionMode === 'connected' ? 'success' : connectionMode === 'loading' ? 'accent' : 'danger'}
            />
          }
        />

        <View style={styles.statusRow}>
          <View style={[styles.statusCard, { backgroundColor: theme.surface, borderColor: theme.borderStrong }]}>
            <ThemedText type="eyebrow" themeColor="textSecondary">
              API base
            </ThemedText>
            <ThemedText type="smallBold">{apiBaseUrl}</ThemedText>
          </View>
          <View style={[styles.statusCard, { backgroundColor: theme.surface, borderColor: theme.borderStrong }]}>
            <ThemedText type="eyebrow" themeColor="textSecondary">
              Active game
            </ThemedText>
            <ThemedText type="smallBold">{selectedGame.name}</ThemedText>
          </View>
        </View>

        <View style={styles.searchRow}>
          <View
            style={[
              styles.searchBox,
              { backgroundColor: theme.surface, borderColor: theme.borderStrong },
            ]}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search Wingspan, Root, co-op, timing windows..."
              placeholderTextColor={theme.textSecondary}
              style={[styles.searchInput, { color: theme.text }]}
            />
          </View>

          <View style={styles.filterRow}>
            {filters.map((item) => {
              const active = item === filter;
              return (
                <Pressable
                  key={item}
                  onPress={() => setFilter(item)}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <View
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? theme.accent : theme.surface,
                        borderColor: active ? theme.accent : theme.border,
                      },
                    ]}>
                    <ThemedText
                      type="smallBold"
                      style={{ color: active ? theme.accentContrast : theme.text }}>
                      {item}
                    </ThemedText>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </Panel>

      <View style={styles.composerGrid}>
        <Panel style={styles.composerPanel}>
          <SectionHeader
            eyebrow="Bring your own game"
            title="Create a custom entry and attach rules"
            caption="You can paste cleaned text, upload a PDF or DOCX, or do both."
          />

          <View style={styles.formGrid}>
            <View style={styles.field}>
              <ThemedText type="eyebrow" themeColor="textSecondary">
                Game name
              </ThemedText>
              <TextInput
                value={draftName}
                onChangeText={setDraftName}
                placeholder="Example: Ark Nova"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              />
            </View>

            <View style={styles.field}>
              <ThemedText type="eyebrow" themeColor="textSecondary">
                Hook
              </ThemedText>
              <TextInput
                value={draftHook}
                onChangeText={setDraftHook}
                placeholder="One-line description of the table feel"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { color: theme.text, borderColor: theme.border }]}
              />
            </View>

            <View style={styles.rowInputs}>
              <TextInput
                value={draftGenre}
                onChangeText={setDraftGenre}
                placeholder="Genre"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, styles.rowInput, { color: theme.text, borderColor: theme.border }]}
              />
              <TextInput
                value={draftComplexity}
                onChangeText={(value) => {
                  const nextValue =
                    value === 'Light' || value === 'Medium' || value === 'Heavy'
                      ? value
                      : draftComplexity;
                  setDraftComplexity(nextValue);
                }}
                placeholder="Light / Medium / Heavy"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, styles.rowInput, { color: theme.text, borderColor: theme.border }]}
              />
            </View>

            <View style={styles.rowInputs}>
              <TextInput
                value={draftPlayerCount}
                onChangeText={setDraftPlayerCount}
                placeholder="Players"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, styles.rowInput, { color: theme.text, borderColor: theme.border }]}
              />
              <TextInput
                value={draftPlayTime}
                onChangeText={setDraftPlayTime}
                placeholder="Play time"
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, styles.rowInput, { color: theme.text, borderColor: theme.border }]}
              />
            </View>

            <TextInput
              value={draftFocus}
              onChangeText={setDraftFocus}
              placeholder="What kind of rules arguments should this game resolve?"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
            />

            <TextInput
              value={draftTags}
              onChangeText={setDraftTags}
              placeholder="Tags separated by commas"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.border }]}
            />

            <View
              style={[
                styles.ruleTextShell,
                {
                  borderColor: theme.borderStrong,
                  backgroundColor: theme.surfaceMuted,
                },
              ]}>
              <ThemedText type="eyebrow" themeColor="textSecondary">
                Paste rule text
              </ThemedText>
              <TextInput
                multiline
                value={draftRuleText}
                onChangeText={setDraftRuleText}
                placeholder="Paste a rules section, FAQ, or copied PDF text here..."
                placeholderTextColor={theme.textSecondary}
                style={[styles.ruleTextInput, { color: theme.text }]}
              />
            </View>

            <View style={styles.attachRow}>
              <Pressable onPress={handlePickFile} style={({ pressed }) => pressed && styles.pressed}>
                <View style={[styles.secondaryButton, { borderColor: theme.borderStrong }]}>
                  <ThemedText type="smallBold">Choose rulebook file</ThemedText>
                </View>
              </Pressable>

              {pickedAsset ? (
                <View style={[styles.fileBadge, { backgroundColor: theme.surfaceMuted }]}>
                  <ThemedText type="smallBold">{pickedAsset.name}</ThemedText>
                </View>
              ) : null}
            </View>

            <View style={styles.actionRow}>
              <Pressable
                onPress={handleCreateAndAttach}
                disabled={isSubmitting}
                style={({ pressed }) => pressed && styles.pressed}>
                <View style={[styles.primaryButton, { backgroundColor: theme.accent }]}>
                  <ThemedText type="smallBold" style={{ color: theme.accentContrast }}>
                    {isSubmitting ? 'Saving...' : 'Create custom game'}
                  </ThemedText>
                </View>
              </Pressable>

              <Pressable
                onPress={handleAttachToSelected}
                disabled={isSubmitting}
                style={({ pressed }) => pressed && styles.pressed}>
                <View style={[styles.secondaryButton, { borderColor: theme.borderStrong }]}>
                  <ThemedText type="smallBold">Attach to active game</ThemedText>
                </View>
              </Pressable>
            </View>

            {feedback ? (
              <View style={[styles.feedbackBox, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
                <ThemedText type="smallBold">{feedback}</ThemedText>
              </View>
            ) : null}
          </View>
        </Panel>

        <View style={styles.collectionColumn}>
          {featuredCollections.map((collection) => (
            <Panel key={collection.id} style={styles.collectionCard}>
              <ThemedText type="eyebrow" themeColor="textSecondary">
                Collection
              </ThemedText>
              <ThemedText type="section">{collection.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {collection.note}
              </ThemedText>
            </Panel>
          ))}
        </View>
      </View>

      <View style={styles.gameGrid}>
        {visibleGames.map((game) => {
          const isActive = game.id === selectedGame.id;
          return (
            <Panel key={game.id} style={styles.gameCard}>
              <View style={styles.gameHeader}>
                <View
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: game.palette.accentSoft,
                      borderColor: game.palette.accent,
                    },
                  ]}>
                  <ThemedText
                    type="eyebrow"
                    style={{
                      color: game.palette.ink,
                    }}>
                    {game.name.slice(0, 2)}
                  </ThemedText>
                </View>

                {isActive ? (
                  <Pill label="Active table" tone="success" />
                ) : game.isCustom ? (
                  <Pill label="Custom" tone="accent" />
                ) : (
                  <Pill label={game.genre} />
                )}
              </View>

              <ThemedText type="section">{game.name}</ThemedText>
              <ThemedText type="default">{game.hook}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {game.rulebookFocus}
              </ThemedText>

              <View style={styles.metaWrap}>
                <View style={[styles.metaChip, { backgroundColor: theme.surfaceMuted }]}>
                  <ThemedText type="smallBold">{game.playerCount}</ThemedText>
                </View>
                <View style={[styles.metaChip, { backgroundColor: theme.surfaceMuted }]}>
                  <ThemedText type="smallBold">{game.playTime}</ThemedText>
                </View>
                <View style={[styles.metaChip, { backgroundColor: theme.surfaceMuted }]}>
                  <ThemedText type="smallBold">{game.complexity}</ThemedText>
                </View>
                <View style={[styles.metaChip, { backgroundColor: theme.surfaceMuted }]}>
                  <ThemedText type="smallBold">
                    {game.ruleSourceCount ?? 0} rule source{(game.ruleSourceCount ?? 0) === 1 ? '' : 's'}
                  </ThemedText>
                </View>
              </View>

              <View style={styles.tagsRow}>
                {game.tags.map((tag) => (
                  <View key={tag} style={[styles.tagChip, { borderColor: theme.border }]}>
                    <ThemedText type="small">{tag}</ThemedText>
                  </View>
                ))}
              </View>

              <View style={styles.cardActionRow}>
                <Pressable
                  onPress={() => {
                    selectGame(game.id);
                    router.push('/');
                  }}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <View style={[styles.primaryButton, { backgroundColor: game.palette.accent }]}>
                    <ThemedText type="smallBold" style={{ color: '#fff8ee' }}>
                      Make active
                    </ThemedText>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => {
                    selectGame(game.id);
                    router.push('/session');
                  }}
                  style={({ pressed }) => pressed && styles.pressed}>
                  <View style={[styles.secondaryButton, { borderColor: theme.borderStrong }]}>
                    <ThemedText type="smallBold">Open session</ThemedText>
                  </View>
                </Pressable>
              </View>
            </Panel>
          );
        })}
      </View>
    </RulebookScreen>
  );
}

const styles = StyleSheet.create({
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  statusCard: {
    borderWidth: 1,
    borderRadius: Radius.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    gap: 4,
    minWidth: 200,
  },
  searchRow: {
    gap: Spacing.two,
  },
  searchBox: {
    borderWidth: 1,
    borderRadius: Radius.four,
    paddingHorizontal: Spacing.three,
    paddingVertical: 6,
  },
  searchInput: {
    minHeight: 48,
    fontFamily: Fonts.sans,
    fontSize: 17,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  filterChip: {
    borderRadius: Radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
  },
  composerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
    alignItems: 'stretch',
  },
  composerPanel: {
    flex: 1.4,
    minWidth: 320,
  },
  collectionColumn: {
    flex: 0.8,
    minWidth: 260,
    gap: Spacing.three,
  },
  collectionCard: {
    minWidth: 220,
  },
  formGrid: {
    gap: Spacing.two,
  },
  field: {
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: Radius.three,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: Fonts.sans,
    fontSize: 16,
  },
  rowInputs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  rowInput: {
    flex: 1,
    minWidth: 140,
  },
  ruleTextShell: {
    borderWidth: 1,
    borderRadius: Radius.four,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  ruleTextInput: {
    minHeight: 180,
    textAlignVertical: 'top',
    fontFamily: Fonts.sans,
    fontSize: 16,
    lineHeight: 24,
  },
  attachRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    alignItems: 'center',
  },
  fileBadge: {
    borderRadius: Radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: 300,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  feedbackBox: {
    borderWidth: 1,
    borderRadius: Radius.three,
    padding: Spacing.three,
  },
  gameGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.three,
  },
  gameCard: {
    flex: 1,
    minWidth: 280,
    maxWidth: 420,
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.two,
  },
  swatch: {
    width: 52,
    height: 52,
    borderRadius: Radius.three,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  metaChip: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radius.pill,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  tagChip: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  cardActionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  primaryButton: {
    borderRadius: Radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  secondaryButton: {
    borderRadius: Radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
  },
  pressed: {
    opacity: 0.76,
  },
});
