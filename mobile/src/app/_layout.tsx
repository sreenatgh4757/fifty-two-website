import { Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold, useFonts } from '@expo-google-fonts/poppins';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Toast } from '@/components/Toast';
import { color, MAX_WIDTH } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

// Deep links straight to an item or the story still have the tabs underneath to go back to.
export const unstable_settings = { anchor: '(tabs)' };

export default function RootLayout() {
  const [loaded, error] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold, Poppins_700Bold });
  const ready = loaded || !!error;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={styles.surround}>
      <SafeAreaProvider>
        {/* On a wide browser window the app sits in a centred phone-width column. */}
        <View style={styles.column}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="item/[id]"
              options={Platform.select({
                // Native: a real sheet with drag-to-close and a grabber.
                default: { presentation: 'formSheet', sheetAllowedDetents: [0.92], sheetGrabberVisible: true, sheetCornerRadius: 28, contentStyle: { backgroundColor: color.bg } },
                // Web has no native sheet, so the route draws its own over a transparent modal.
                web: { presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } },
              })}
            />
            <Stack.Screen name="story" options={{ animation: 'fade', contentStyle: { backgroundColor: color.night } }} />
          </Stack>
          <Toast />
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  surround: { flex: 1, backgroundColor: Platform.OS === 'web' ? color.bg2 : color.bg },
  column: { flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? MAX_WIDTH : undefined, alignSelf: 'center', backgroundColor: color.bg, overflow: 'hidden' },
});
