import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { TabScreen } from '@/components/tab-screen';
import { Typography } from '@/components/typography';
import { BottomTabInset, Spacing } from '@/constants/theme';

export default function DashboardScreen() {
  const router = useRouter();

  return (
    <TabScreen title="Dashboard">
      {/* TODO: period stats and recent games, once scoring exists. */}
      <View style={styles.content}>
        <Typography themeColor="textSecondary">
          Your stats and recent games will appear here.
        </Typography>
      </View>

      <View style={styles.footer}>
        <Button
          label="New session"
          onPress={() => router.push('/session/new')}
        />
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  footer: {
    paddingBottom: BottomTabInset + Spacing.xxl,
  },
});
