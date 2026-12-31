import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { FontFamily } from '@/constants/theme';
import { DATABASE_NAME, migrate } from '@/db/migrations';
import { useAppFonts } from '@/hooks/use-app-fonts';
import { useTheme } from '@/hooks/use-theme';

SplashScreen.preventAutoHideAsync();

// Keeps the tabs underneath when the app opens straight to another screen.
export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const fontsReady = useAppFonts();

  if (!fontsReady) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate}>
        <RootStack />
      </SQLiteProvider>
    </ThemeProvider>
  );
}

/** Mounts once the database is ready, so it also hides the splash screen. */
function RootStack() {
  const theme = useTheme();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: theme.background },
        headerBackButtonDisplayMode: 'minimal',
        headerTitleStyle: { fontFamily: FontFamily },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="session/new"
        options={{ presentation: 'modal', title: 'New session' }}
      />
      <Stack.Screen name="session/[id]" options={{ title: 'Session' }} />
      <Stack.Screen name="game/[id]" options={{ title: 'Game' }} />
      <Stack.Screen name="archived" options={{ title: 'Archived sessions' }} />
    </Stack>
  );
}
