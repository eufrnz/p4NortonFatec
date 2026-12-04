import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOut, LinearTransition, ReduceMotion } from 'react-native-reanimated';

import { color, EASE_OUT, space, type } from '@/components/theme';
import { useToast } from '@/components/toast';
import { Button, Empty } from '@/components/ui';
import { mensagemDeErro } from '@/lib/api';
import { confirmar } from '@/lib/confirm';
import { agrupar, moeda, pedidoCurto, precoFinal, total } from '@/lib/format';
import { useStore } from '@/lib/store';
import type { Pedido } from '@/lib/types';

export default function Pedidos() {
  const toast = useToast();
  const { cliente, pedidos, recarregarConta, cancelarPedido } = useStore();
  const [atualizando, setAtualizando] = useState(false);
  const [cancelando, setCancelando] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      recarregarConta().catch(() => {});
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cliente?.id]),
  );

  const pad = { paddingTop: space.lg };

  if (!cliente) {
    return (
      <View style={[styles.screen, pad]}>
        <Empty icon="receipt-outline" title="Seus pedidos" text="Entre para acompanhar o que você comprou.">
          <Button label="Entrar" onPress={() => router.push('/login')} />
        </Empty>
      </View>
    );
  }

  async function cancelar(p: Pedido) {
    if (!(await confirmar('Cancelar pedido?', `O pedido ${pedidoCurto(p.id)} será excluído.`, 'Cancelar pedido'))) return;
    setCancelando(p.id);
    try {
      await cancelarPedido(p.id);
      toast('Pedido cancelado');
    } catch (e) {
      toast(mensagemDeErro(e), 'erro');
    } finally {
      setCancelando(null);
    }
  }

  async function puxar() {
    setAtualizando(true);
    await recarregarConta().catch(() => {});
    setAtualizando(false);
  }

  const lista = [...pedidos].reverse();

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[pad, { paddingBottom: space.xxl, flexGrow: 1 }]}
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={puxar} tintColor={color.text} />}
    >
      <View style={{ paddingHorizontal: space.lg, paddingBottom: space.lg }}>
        <Text style={type.title}>Meus pedidos</Text>
        <Text style={type.small}>{pedidos.length} no histórico</Text>
      </View>

      {lista.length === 0 ? (
        <Empty icon="receipt-outline" title="Nenhum pedido ainda" text="Quando você fechar um carrinho, ele aparece aqui.">
          <Button label="Ver a loja" variant="secondary" onPress={() => router.navigate('/')} />
        </Empty>
      ) : (
        lista.map((p) => (
          <Animated.View
            key={p.id}
            layout={LinearTransition.duration(220).easing(EASE_OUT).reduceMotion(ReduceMotion.System)}
            exiting={FadeOut.duration(160).reduceMotion(ReduceMotion.System)}
            style={styles.card}
          >
            <View style={styles.row}>
              <Text style={styles.code}>{pedidoCurto(p.id)}</Text>
              <Text style={styles.status}>Em processamento</Text>
            </View>
            {agrupar(p.produtos).map(({ produto, qtd }) => (
              <View key={produto.id} style={styles.row}>
                <Text style={[type.body, { flex: 1 }]} numberOfLines={1}>
                  {qtd > 1 ? `${qtd}× ` : ''}
                  {produto.nome}
                </Text>
                <Text style={[type.small, { fontVariant: ['tabular-nums'] }]}>{moeda(precoFinal(produto) * qtd)}</Text>
              </View>
            ))}
            <View style={[styles.row, styles.footer]}>
              <Text style={type.label}>Total</Text>
              <Text style={type.price}>{moeda(total(p.produtos))}</Text>
            </View>
            <Button label="Cancelar pedido" variant="danger" onPress={() => cancelar(p)} loading={cancelando === p.id} />
          </Animated.View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  card: {
    marginHorizontal: space.lg,
    marginBottom: space.md,
    padding: space.lg,
    gap: space.sm,
    backgroundColor: color.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: color.divider,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.md },
  code: { color: color.text, fontSize: 16, fontWeight: 'bold', fontVariant: ['tabular-nums'] },
  status: { color: color.secondary, fontSize: 13, fontWeight: '600' },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.divider, paddingTop: space.sm, marginBottom: space.sm },
});
