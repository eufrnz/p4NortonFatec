import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp, ReduceMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, EASE_OUT, radius, space } from './theme';

type Tone = 'ok' | 'erro';
type Toast = { id: number; text: string; tone: Tone };

const Ctx = createContext<(text: string, tone?: Tone) => void>(() => {});
export const useToast = () => useContext(Ctx);

/** Toast único no topo: entra e sai pela mesma direção (consistência espacial). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const insets = useSafeAreaInsets();

  const show = useCallback((text: string, tone: Tone = 'ok') => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), text, tone });
    timer.current = setTimeout(() => setToast(null), tone === 'erro' ? 4000 : 2400);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <Ctx.Provider value={show}>
      {children}
      <View pointerEvents="none" style={[styles.host, { top: insets.top + space.sm }]}>
        {toast && (
          <Animated.View
            key={toast.id}
            entering={FadeInUp.duration(260).easing(EASE_OUT).reduceMotion(ReduceMotion.System)}
            exiting={FadeOutUp.duration(180).easing(EASE_OUT).reduceMotion(ReduceMotion.System)}
            style={styles.toast}
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
          >
            <View style={[styles.dot, { backgroundColor: toast.tone === 'ok' ? color.primary : color.danger }]} />
            <Text style={styles.text}>{toast.text}</Text>
          </Animated.View>
        )}
      </View>
    </Ctx.Provider>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: space.lg, right: space.lg, alignItems: 'center' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    maxWidth: 460,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { color: color.text, fontSize: 14, fontWeight: '600', flexShrink: 1 },
});
