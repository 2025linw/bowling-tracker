import type { ReactNode } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedView } from '@/components/themed-view';
import { Typography } from '@/components/typography';
import { MaxContentWidth, ScreenPadding, Spacing } from '@/constants/theme';

type TabScreenProps = {
  title: string;
  children: ReactNode;
};

/** Page frame for screens inside the tabs, which have no header of their own. */
export function TabScreen({ title, children }: TabScreenProps) {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={['top', 'left', 'right']} style={styles.content}>
        <Typography type="subtitle">{title}</Typography>
        {children}
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    // On web, the tab bar floats over the top of the page.
    paddingTop: Platform.OS === 'web' ? Spacing.huge : 0,
  },
  content: {
    flex: 1,
    maxWidth: MaxContentWidth,
    paddingHorizontal: ScreenPadding,
    paddingTop: Spacing.lg,
    gap: Spacing.lg,
  },
});
