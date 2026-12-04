import { Ionicons } from '@expo/vector-icons';
import { type ComponentProps, type ComponentRef, type ReactNode, type Ref } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { PressableScale } from './pressable-scale';
import { color, radius, space, type } from './theme';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  icon?: ComponentProps<typeof Ionicons>['name'];
};

export function Button({ label, onPress, variant = 'primary', loading, disabled, icon }: ButtonProps) {
  const fg = variant === 'danger' ? color.danger : color.onPrimary;
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      style={[
        styles.button,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'danger' && styles.dangerBtn,
        (disabled || loading) && { opacity: 0.45 },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {icon && <Ionicons name={icon} size={16} color={fg} />}
          <Text style={[styles.buttonText, { color: fg }]}>{label}</Text>
        </View>
      )}
    </PressableScale>
  );
}

type FieldProps = TextInputProps & { label: string; error?: string; hint?: string; ref?: Ref<ComponentRef<typeof TextInput>> };

export function Field({ label, error, hint, style, ref, ...rest }: FieldProps) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={type.label}>{label}</Text>
      <TextInput
        ref={ref}
        placeholderTextColor={color.faint}
        selectionColor={color.primary}
        style={[styles.input, error ? { borderColor: color.danger } : null, style]}
        {...rest}
      />
      {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={type.small}>{hint}</Text> : null}
    </View>
  );
}

export function Empty({
  icon,
  title,
  text,
  children,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  text?: string;
  children?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={28} color={color.faint} />
      <Text style={[type.title, { textAlign: 'center' }]}>{title}</Text>
      {text ? <Text style={[type.small, { textAlign: 'center', maxWidth: 280 }]}>{text}</Text> : null}
      {children ? <View style={{ alignSelf: 'stretch', marginTop: space.md }}>{children}</View> : null}
    </View>
  );
}

export function Divider() {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: color.divider }} />;
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    padding: 14,
    borderRadius: radius,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  primary: { backgroundColor: color.primary },
  secondary: { backgroundColor: color.secondary },
  dangerBtn: { backgroundColor: color.surface, borderColor: color.danger },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  buttonText: { fontSize: 16, fontWeight: 'bold' },
  input: {
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: radius,
    backgroundColor: color.surface,
    color: color.text,
    padding: 12,
    fontSize: 16, // 16+ evita zoom no iOS web
  },
  error: { color: color.danger, fontSize: 13, lineHeight: 18 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.sm, padding: space.xxl },
});
