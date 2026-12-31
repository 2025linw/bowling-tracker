import { StyleSheet, Text, type TextProps } from 'react-native';

import { TextStyles, type TextType, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type TypographyColor = Exclude<
  ThemeColor,
  | 'background'
  | 'backgroundElement'
  | 'backgroundHovered'
  | 'backgroundSelected'
>;

export type TypographyProps = TextProps & {
  type?: TextType;
  themeColor?: TypographyColor;
};

export function Typography({
  style,
  type = 'default',
  themeColor,
  ...rest
}: TypographyProps) {
  const theme = useTheme();

  return (
    <Text
      style={[{ color: theme[themeColor ?? 'text'] }, styles[type], style]}
      {...rest}
    />
  );
}

const styles = StyleSheet.create(TextStyles);
