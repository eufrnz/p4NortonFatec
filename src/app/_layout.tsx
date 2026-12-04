import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { color } from '@/components/theme';
import { ToastProvider } from '@/components/toast';
import { StoreProvider } from '@/lib/store';

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: color.bg, primary: color.primary },
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: color.bg }}>
      <SafeAreaProvider>
        <ThemeProvider value={navTheme}>
          <StoreProvider>
            <ToastProvider>
              <StatusBar style="dark" />
              <Stack
                screenOptions={{
                  headerBackButtonDisplayMode: 'minimal',
                  contentStyle: { backgroundColor: color.bg },
                }}
              >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="produto/[id]" options={{ title: 'Produto' }} />
                <Stack.Screen name="login" options={{ presentation: 'modal', title: 'Login' }} />
                <Stack.Screen name="cadastro" options={{ presentation: 'modal', title: 'Formulário' }} />
                <Stack.Screen name="sobre" options={{ title: 'Sobre' }} />
                <Stack.Screen name="conta/editar" options={{ presentation: 'modal', title: 'Editar perfil' }} />
                <Stack.Screen name="conta/senha" options={{ presentation: 'modal', title: 'Alterar senha' }} />
                <Stack.Screen name="admin/index" options={{ title: 'Gerenciar produtos' }} />
                <Stack.Screen name="admin/[id]" options={{ presentation: 'modal', title: 'Produto' }} />
              </Stack>
            </ToastProvider>
          </StoreProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
