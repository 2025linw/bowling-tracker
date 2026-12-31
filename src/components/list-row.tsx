import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { Typography } from '@/components/typography';
import { PressedOpacity, Radius, Spacing } from '@/constants/theme';

type ListRowProps = {
  href: Href;
  title: string;
  subtitle: string;
};

export function ListRow({ href, title, subtitle }: ListRowProps) {
  return (
    <Link href={href} asChild>
      <Pressable style={({ pressed }) => pressed && styles.pressed}>
        <ThemedView type="backgroundElement" style={styles.row}>
          <Typography numberOfLines={1}>{title}</Typography>
          <Typography type="small" themeColor="textSecondary">
            {subtitle}
          </Typography>
        </ThemedView>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: Spacing.lg,
    borderRadius: Radius.md,
    gap: Spacing.xxs,
  },
  pressed: {
    opacity: PressedOpacity,
  },
});
