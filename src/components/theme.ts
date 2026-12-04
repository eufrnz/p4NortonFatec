import { Easing, Keyframe, cubicBezier } from 'react-native-reanimated';

// Visual original do app (telas antigas de login/cadastro): fundo claro,
// azul #3A86FF, botão secundário #17A2B8, inputs brancos com borda #B9C6E6, cantos de 8.
export const color = {
  bg: '#F2F2F2',
  surface: '#FFFFFF',
  line: '#B9C6E6', // borda de inputs e cards
  divider: '#E3E8F2',
  text: '#1B1F24',
  muted: '#5B6470',
  faint: '#9AA3AE',
  primary: '#3A86FF',
  secondary: '#17A2B8',
  danger: '#D93025',
  onPrimary: '#FFFFFF',
} as const;

export const radius = 8;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const type = {
  display: { fontSize: 28, fontWeight: 'bold', color: color.text },
  title: { fontSize: 22, fontWeight: 'bold', color: color.text },
  body: { fontSize: 15, lineHeight: 21, color: color.text },
  small: { fontSize: 13, lineHeight: 18, color: color.muted },
  label: { fontSize: 15, fontWeight: '600', color: color.text },
  price: { fontSize: 16, fontWeight: 'bold', color: color.text, fontVariant: ['tabular-nums'] },
} as const;

// Curvas fortes (Emil Kowalski). Nunca ease-in em UI.
export const EASE_OUT_CSS = cubicBezier(0.23, 1, 0.32, 1);
export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);

// Entrada "pop": nunca de scale(0) — parte de 0.9 com opacidade.
export const popIn = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 0.9 }] },
  100: { opacity: 1, transform: [{ scale: 1 }], easing: EASE_OUT },
}).duration(320);
