import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { color, space, type } from '@/components/theme';
import { useToast } from '@/components/toast';
import { Button, Empty } from '@/components/ui';
import { mensagemDeErro } from '@/lib/api';
import { confirmar } from '@/lib/confirm';
import { useStore } from '@/lib/store';

function Row({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <PressableScale scaleTo={0.98} onPress={onPress} accessibilityRole="button" style={styles.row}>
      <Ionicons name={icon} size={20} color={danger ? color.danger : color.text} />
      <Text style={[styles.rowText, danger && { color: color.danger }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={16} color={color.faint} />
    </PressableScale>
  );
}

export default function Conta() {
  const toast = useToast();
  const { cliente, logout, excluirConta } = useStore();
  const [excluindo, setExcluindo] = useState(false);
  const pad = { paddingTop: space.lg };

  if (!cliente) {
    return (
      <View style={[styles.screen, pad]}>
        <Empty icon="person-outline" title="Faça seu login" text="Entre para comprar, acompanhar pedidos e gerenciar seu perfil.">
          <View style={{ gap: space.sm }}>
            <Button label="Entrar" onPress={() => router.push('/login')} />
            <Button label="Novo cadastro" variant="secondary" onPress={() => router.push('/cadastro')} />
          </View>
        </Empty>
        <Admin />
      </View>
    );
  }

  async function excluir() {
    if (!(await confirmar('Excluir conta?', 'Seu carrinho e histórico de pedidos também serão apagados.', 'Excluir'))) return;
    setExcluindo(true);
    try {
      await excluirConta();
      toast('Conta excluída');
    } catch (e) {
      toast(mensagemDeErro(e), 'erro');
      setExcluindo(false);
    }
  }

  const go = (href: Href) => () => router.push(href);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[pad, { paddingBottom: space.xxl }]}>
      <View style={{ paddingHorizontal: space.lg, gap: 4 }}>
        <Text style={type.title} numberOfLines={2}>
          {cliente.nome}
        </Text>
        <Text style={type.small}>Cliente #{cliente.id}</Text>
      </View>

      <View style={styles.card}>
        <Info label="E-mail" value={cliente.email} />
        <Info label="Telefone" value={cliente.telefone} />
        <Info label="Endereço" value={cliente.logradouro} />
      </View>

      <View style={styles.group}>
        <Row icon="create-outline" label="Editar perfil" onPress={go('/conta/editar')} />
        <Row icon="key-outline" label="Alterar senha" onPress={go('/conta/senha')} />
        <Row icon="cube-outline" label="Gerenciar produtos" onPress={go('/admin')} />
      </View>

      <View style={styles.group}>
        <Row icon="information-circle-outline" label="Sobre o app" onPress={go('/sobre')} />
      </View>

      <View style={styles.group}>
        <Row icon="log-out-outline" label="Sair" onPress={() => { logout(); toast('Até a próxima'); }} />
        <Row icon="trash-outline" label={excluindo ? 'Excluindo…' : 'Excluir conta'} onPress={excluir} danger />
      </View>

    </ScrollView>
  );
}

function Admin() {
  return (
    <View style={[styles.group, { marginBottom: space.xxl }]}>
      <Row icon="cube-outline" label="Gerenciar produtos" onPress={() => router.push('/admin')} />
      <Row icon="information-circle-outline" label="Sobre o app" onPress={() => router.push('/sobre')} />
    </View>
  );
}

function Info({ label, value }: { label: string; value?: string | null }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={type.label}>{label}</Text>
      <Text style={type.body}>{value || '—'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  card: {
    margin: space.lg,
    padding: space.lg,
    gap: space.md,
    backgroundColor: color.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: color.divider,
  },
  group: {
    marginHorizontal: space.lg,
    marginBottom: space.lg,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: color.divider,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    minHeight: 54,
    backgroundColor: color.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: color.divider,
  },
  rowText: { flex: 1, color: color.text, fontSize: 15, fontWeight: '600' },
});
