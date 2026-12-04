import { Text, View } from 'react-native';

import { color, space, type } from '@/components/theme';
import { API_URL } from '@/lib/api';

export default function Sobre() {
  return (
    <View style={{ flex: 1, padding: 24, gap: space.sm, backgroundColor: color.bg }}>
      <Text style={type.title}>Sobre o app</Text>
      <Text style={type.body}>Projeto da aula de React Native com Expo.</Text>
      <Text style={type.small}>Loja integrada ao backend Spring (cliente, produto, carrinho e pedido).</Text>
      <Text style={[type.small, { marginTop: space.lg }]}>Servidor: {API_URL}</Text>
    </View>
  );
}
