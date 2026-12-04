import { Alert, Platform } from 'react-native';

/** Confirmação destrutiva que funciona em iOS, Android e web. */
export function confirmar(titulo: string, msg: string, acao: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${titulo}\n\n${msg}`));
  return new Promise((ok) =>
    Alert.alert(titulo, msg, [
      { text: 'Voltar', style: 'cancel', onPress: () => ok(false) },
      { text: acao, style: 'destructive', onPress: () => ok(true) },
    ]),
  );
}
