import { useFonts } from 'expo-font';

import { FontFamily } from '@/constants/theme';

/** The `expo-font` plugin does not cover web, so fonts are loaded at runtime here. */
export function useAppFonts() {
  const [loaded, error] = useFonts([
    {
      fontFamily: FontFamily,
      fontDefinitions: [
        {
          path: require('@/assets/fonts/Inter-VariableFont_opsz,wght.ttf'),
          weight: '100 900',
          style: 'normal',
        },
        {
          path: require('@/assets/fonts/Inter-Italic-VariableFont_opsz,wght.ttf'),
          weight: '100 900',
          style: 'italic',
        },
      ],
    },
  ]);

  // If loading fails, render anyway with the system font.
  return loaded || error !== null;
}
