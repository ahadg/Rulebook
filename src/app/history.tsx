import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Panel, Pill, RulebookScreen, SectionHeader, VerdictPill } from '@/components/rulebook/ui';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useRulebook } from '@/providers/rulebook-provider';
import type { Verdict } from '@/types/rulebook';

const filters: Array<'all' | Verdict> = ['all', 'yes', 'no', 'depends'];

export default function HistoryScreen() {
  const theme = useTheme();
  const { history, selectedGame } = useRulebook();
  const [filter, setFilter] = useState<(typeof filters)[number]>('all');

  const visibleHistory = history.filter((item) => {
    if (filter === 'all') {
      return true;
    }
    return item.verdict === filter;
  });

  return (
    <RulebookScreen>
      <Panel>
        <SectionHeader
          eyebrow="History"
          title="Rulings you can re-open in one tap"
          caption={`Showing answers across all games. ${selectedGame.name} remains the active table.`}
          action={<Pill label={`${history.length} saved`} />}
        />

        <View style={styles.filterRow}>
          {filters.map((item) => {
            const active = item === filter;
            return (
              <Pressable key={item} onPress={() => setFilter(item)} style={({ pressed }) => pressed && styles.pressed}>
                <View
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? theme.backgroundSelected : theme.surfaceMuted,
                      borderColor: active ? theme.borderStrong : theme.border,
                    },
                  ]}>
                  <ThemedText type="smallBold">{item === 'all' ? 'All' : item}</ThemedText>
                </View>
              </Pressable>
            );
          })}
        </View>
      </Panel>

      <View style={styles.historyList}>
        {visibleHistory.map((item) => (
          <Panel key={item.id}>
            <View style={styles.rowBetween}>
              <View style={styles.copyStack}>
                <ThemedText type="eyebrow" themeColor="textSecondary">
                  {item.gameId.replace('-', ' ')}
                </ThemedText>
                <ThemedText type="section">{item.question}</ThemedText>
              </View>
              <VerdictPill verdict={item.verdict} />
            </View>

            <ThemedText type="default">{item.shortAnswer}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {item.explanation}
            </ThemedText>

            <View style={[styles.citationStrip, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
              <ThemedText type="smallBold">
                {item.citation.title} · {item.citation.section}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {item.citation.excerpt}
              </ThemedText>
            </View>
          </Panel>
        ))}
      </View>
    </RulebookScreen>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  filterChip: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  historyList: {
    gap: Spacing.three,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  copyStack: {
    flex: 1,
    minWidth: 220,
    gap: 4,
  },
  citationStrip: {
    borderWidth: 1,
    borderRadius: Radius.three,
    padding: Spacing.three,
    gap: 6,
  },
  pressed: {
    opacity: 0.76,
  },
});
