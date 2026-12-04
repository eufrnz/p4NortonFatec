import { useState, type ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { EASE_OUT_CSS } from './theme';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  /** Estilo do Pressable externo (ex.: flex numa grade). */
  containerStyle?: StyleProp<ViewStyle>;
  children: ReactNode;
  /** 0.97 padrão; use 0.98 para superfícies grandes (cards). */
  scaleTo?: number;
};

/**
 * Feedback no press-in, commit no press-out.
 * Transição CSS do Reanimated: roda na UI thread, interrompível, 120ms ease-out.
 */
export function PressableScale({ style, containerStyle, children, scaleTo = 0.97, disabled, ...rest }: Props) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      {...rest}
      disabled={disabled}
      style={containerStyle}
      pressRetentionOffset={{ top: 16, bottom: 16, left: 16, right: 16 }}
      onPressIn={(e) => {
        setPressed(true);
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        rest.onPressOut?.(e);
      }}
    >
      <Animated.View
        style={[
          style,
          {
            transform: [{ scale: pressed && !disabled ? scaleTo : 1 }],
            transitionProperty: 'transform',
            transitionDuration: 120,
            transitionTimingFunction: EASE_OUT_CSS,
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
