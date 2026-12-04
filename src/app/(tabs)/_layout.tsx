import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { useStore } from '@/lib/store';

export default function TabsLayout() {
  const { carrinho, cliente } = useStore();
  const itens = carrinho?.produtos.length ?? 0;

  return (
    <Tabs
      screenOptions={{
        // Abas são pares: troca instantânea, sem slide.
        animation: 'none',
        tabBarActiveTintColor: 'blue',
        tabBarInactiveTintColor: 'gray',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color: c, focused }) => <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={c as string} />,
        }}
      />
      <Tabs.Screen
        name="carrinho"
        options={{
          title: 'Carrinho',
          tabBarBadge: itens > 0 ? itens : undefined,
          tabBarIcon: ({ color: c, focused }) => <Ionicons name={focused ? 'bag' : 'bag-outline'} size={22} color={c as string} />,
        }}
      />
      <Tabs.Screen
        name="pedidos"
        options={{
          title: 'Pedidos',
          tabBarIcon: ({ color: c, focused }) => (
            <Ionicons name={focused ? 'receipt' : 'receipt-outline'} size={22} color={c as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="conta"
        options={{
          title: cliente ? 'Conta' : 'Login',
          tabBarIcon: ({ color: c, focused }) => (
            <Ionicons name={focused ? 'person' : 'person-outline'} size={22} color={c as string} />
          ),
        }}
      />
    </Tabs>
  );
}
