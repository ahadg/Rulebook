import { PropsWithChildren, ReactNode } from 'react';
import { Platform, ScrollView, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Colors, Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Verdict } from '@/types/rulebook';

type RulebookScreenProps = PropsWithChildren<{
  contentContainerStyle?: StyleProp<ViewStyle>;
}>;

type PanelProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  tone?: 'default' | 'ink' | 'accent';
}>;

type PillProps = {
  label: string;
  tone?: 'neutral' | 'accent' | 'success' | 'danger';
};

type MetricCardProps = {
  label: string;
  value: string;
  caption?: string;
};

export function RulebookScreen({ children, contentContainerStyle }: RulebookScreenProps) {
  const theme = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <View style={[styles.orb, styles.orbOne, { backgroundColor: theme.accentSoft }]} />
      <View style={[styles.orb, styles.orbTwo, { backgroundColor: theme.surfaceMuted }]} />
      <View style={[styles.gridStroke, { borderColor: theme.border }]} />

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}>
          {children}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

export function Panel({ children, style, tone = 'default' }: PanelProps) {
  const theme = useTheme();
  const palette =
    tone === 'ink'
      ? {
          backgroundColor: theme.navy,
          borderColor: theme.borderStrong,
        }
      : tone === 'accent'
        ? {
            backgroundColor: theme.accentSoft,
            borderColor: theme.borderStrong,
          }
        : {
            backgroundColor: theme.surface,
            borderColor: theme.border,
          };

  return <View style={[styles.panel, palette, style]}>{children}</View>;
}

export function Pill({ label, tone = 'neutral' }: PillProps) {
  const theme = useTheme();
  const toneStyle =
    tone === 'accent'
      ? { backgroundColor: theme.accent, color: theme.accentContrast }
      : tone === 'success'
        ? { backgroundColor: theme.success, color: theme.accentContrast }
        : tone === 'danger'
          ? { backgroundColor: theme.danger, color: theme.accentContrast }
          : { backgroundColor: theme.backgroundSelected, color: theme.text };

  return (
    <View style={[styles.pill, { backgroundColor: toneStyle.backgroundColor }]}>
      <ThemedText type="eyebrow" style={{ color: toneStyle.color }}>
        {label}
      </ThemedText>
    </View>
  );
}

export function VerdictPill({ verdict }: { verdict: Verdict }) {
  if (verdict === 'yes') {
    return <Pill label="Yes" tone="success" />;
  }
  if (verdict === 'no') {
    return <Pill label="No" tone="danger" />;
  }
  return <Pill label="Depends" tone="accent" />;
}

export function MetricCard({ label, value, caption }: MetricCardProps) {
  const theme = useTheme();

  return (
    <View style={[styles.metricCard, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
      <ThemedText type="eyebrow" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText
        type="section"
        style={{
          color: theme.text,
          fontFamily: Fonts.serif,
        }}>
        {value}
      </ThemedText>
      {caption ? (
        <ThemedText type="small" themeColor="textSecondary">
          {caption}
        </ThemedText>
      ) : null}
    </View>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  caption,
  action,
}: {
  eyebrow?: string;
  title: string;
  caption?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionCopy}>
        {eyebrow ? (
          <ThemedText type="eyebrow" themeColor="textSecondary">
            {eyebrow}
          </ThemedText>
        ) : null}
        <ThemedText type="section">{title}</ThemedText>
        {caption ? (
          <ThemedText type="small" themeColor="textSecondary">
            {caption}
          </ThemedText>
        ) : null}
      </View>
      {action}
    </View>
  );
}

const shadowStyle =
  Platform.OS === 'web'
    ? ({
        boxShadow: `0 16px 32px ${Colors.light.shadow}`,
      } satisfies ViewStyle)
    : ({
        shadowColor: Colors.light.shadow,
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.18,
        shadowRadius: 20,
        elevation: 10,
      } satisfies ViewStyle);

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
    maxWidth: MaxContentWidth,
  },
  orb: {
    position: 'absolute',
    borderRadius: Radius.pill,
    opacity: 0.42,
  },
  orbOne: {
    width: 280,
    height: 280,
    top: -120,
    right: -80,
  },
  orbTwo: {
    width: 220,
    height: 220,
    bottom: 120,
    left: -100,
  },
  gridStroke: {
    position: 'absolute',
    top: 140,
    left: 24,
    right: 24,
    bottom: 24,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: Radius.five,
    opacity: 0.35,
  },
  panel: {
    borderWidth: 1,
    borderRadius: Radius.four,
    padding: Spacing.three,
    gap: Spacing.two,
    ...shadowStyle,
  },
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  metricCard: {
    flex: 1,
    minWidth: 140,
    padding: Spacing.three,
    borderRadius: Radius.three,
    borderWidth: 1,
    gap: 6,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  sectionCopy: {
    flex: 1,
    gap: 4,
  },
});
