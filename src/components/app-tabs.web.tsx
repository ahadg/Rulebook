import {
  Tabs,
  TabList,
  TabListProps,
  TabSlot,
  TabTrigger,
  TabTriggerSlotProps,
} from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useRulebook } from '@/providers/rulebook-provider';

const tabItems = [
  { name: 'home', href: '/', label: 'Ask' },
  { name: 'games', href: '/games', label: 'Games' },
  { name: 'session', href: '/session', label: 'Session' },
  { name: 'history', href: '/history', label: 'History' },
] as const;

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          {tabItems.map((tab) => (
            <TabTrigger key={tab.name} name={tab.name} href={tab.href} asChild>
              <TabButton>{tab.label}</TabButton>
            </TabTrigger>
          ))}
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

function CustomTabList(props: TabListProps) {
  return (
    <View {...props} style={styles.container}>
      <ThemedView type="backgroundElement" style={styles.inner}>
        <WebTabsMeta />

        <View style={styles.tabRow}>{props.children}</View>

        <WebTabsStatus />
      </ThemedView>
    </View>
  );
}

function WebTabsMeta() {
  const { selectedGame } = useRulebook();

  return (
    <View style={styles.metaBlock}>
      <ThemedText type="eyebrow" themeColor="textSecondary">
        Rulebook
      </ThemedText>
      <ThemedText type="smallBold">{selectedGame.name} active</ThemedText>
    </View>
  );
}

function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...props} style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}>
      <ThemedView
        type={isFocused ? 'backgroundSelected' : 'backgroundElement'}
        style={styles.tabButton}>
        <ThemedText type="smallBold" themeColor={isFocused ? 'text' : 'textSecondary'}>
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

function WebTabsStatus() {
  const { connectionMode } = useRulebook();

  return (
    <View style={styles.rightPill}>
      <ThemedText type="eyebrow">
        {connectionMode === 'connected'
          ? 'Backend live'
          : connectionMode === 'loading'
            ? 'Connecting'
            : 'Fallback mode'}
      </ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {connectionMode === 'connected' ? 'Rules indexed' : 'Local backup'}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    width: '100%',
    padding: Spacing.three,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: MaxContentWidth,
    borderRadius: Radius.five,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  metaBlock: {
    marginRight: 'auto',
    gap: 2,
  },
  tabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  rightPill: {
    marginLeft: 'auto',
    gap: 2,
    alignItems: 'flex-end',
  },
  pressable: {
    borderRadius: Radius.pill,
  },
  pressed: {
    opacity: 0.72,
  },
  tabButton: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    borderRadius: Radius.pill,
  },
});
