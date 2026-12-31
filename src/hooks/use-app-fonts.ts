/**
 * On iOS and Android, fonts are embedded at build time by the `expo-font` plugin in app.json,
 * so they are always ready. See use-app-fonts.web.ts for web.
 */
export function useAppFonts() {
  return true;
}
