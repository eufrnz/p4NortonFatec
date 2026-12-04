import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeOut, LinearTransition, ReduceMotion } from 'react-native-reanimated';

import { ProductImage } from '@/components/product-card';
import { color, EASE_OUT, popIn, space, type } from '@/components/theme';
import { useToast } from '@/components/toast';
import { Button, Divider, Empty } from '@/components/ui';
import { mensagemDeErro } from '@/lib/api';
import { agrupar, moeda, pedidoCurto, precoFinal, total } from '@/lib/format';
import { useStore } from '@/lib/store';
import type { Pedido } from '@/lib/types';

const layout = LinearTransition.duration(220).easing(EASE_OUT).reduceMotion(ReduceMotion.System);

export default function CarrinhoTela() {
  const toast = useToast();
  const { cliente, carrinho, recarregarCarrinho, adicionar, remover, finalizar } = useStore();
  const [ocupado, setOcupado] = useState<number | 'checkout' | null>(null);
  const [atualizando, setAtualizando] = useState(false);
  const [confirmado, setConfirmado] = useState<Pedido | null>(null);

  useFocusEffect(
    useCallback(() => {
      recarregarCarrinho().catch(() => {});
    }, [recarregarCarrinho]),
  );

  const pad = { paddingTop: space.lg };

  if (!cliente) {
    return (
      <View style={[styles.screen, pad]}>
        <Empty icon="bag-outline" title="Seu carrinho" text="Entre na sua conta para guardar peças e fechar pedidos.">
          <Button label="Entrar" onPress={() => router.push('/login')} />
        </Empty>
      </View>
    );
  }

  if (confirmado) {
    return (
      <View style={[styles.screen, pad]}>
        <View style={styles.success}>
          {/* Caixa fixa: no web o entering deixa o filho absoluto durante a animação */}
          <View style={styles.checkSlot}>
            <Animated.View entering={popIn.reduceMotion(ReduceMotion.System)} style={styles.check}>
              <Ionicons name="checkmark" size={36} color={color.onPrimary} />
            </Animated.View>
          </View>
          <Text style={type.small}>Pedido {pedidoCurto(confirmado.id)}</Text>
          <Text style={[type.display, { textAlign: 'center' }]}>Pedido confirmado!</Text>
          <Text style={[type.small, { textAlign: 'center', maxWidth: 280 }]}>
            {confirmado.produtos.length} {confirmado.produtos.length === 1 ? 'item' : 'itens'} ·{' '}
            {moeda(total(confirmado.produtos))}. Enviamos os detalhes para {cliente.email}.
          </Text>
          <View style={{ alignSelf: 'stretch', gap: space.sm, marginTop: space.xl }}>
            <Button label="Ver meus pedidos" onPress={() => { setConfirmado(null); router.navigate('/pedidos'); }} />
            <Button label="Continuar comprando" variant="secondary" onPress={() => { setConfirmado(null); router.navigate('/'); }} />
          </View>
        </View>
      </View>
    );
  }

  const itens = agrupar(carrinho?.produtos ?? []);
  const soma = total(carrinho?.produtos ?? []);

  async function mais(id: number) {
    setOcupado(id);
    try {
      await adicionar(id);
      Haptics.selectionAsync();
    } catch (e) {
      toast(mensagemDeErro(e), 'erro');
    } finally {
      setOcupado(null);
    }
  }

  async function tirar(id: number) {
    setOcupado(id);
    try {
      await remover(id);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) {
      toast(mensagemDeErro(e), 'erro');
    } finally {
      setOcupado(null);
    }
  }

  async function fechar() {
    setOcupado('checkout');
    try {
      const pedido = await finalizar();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setConfirmado(pedido);
    } catch (e) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast(mensagemDeErro(e), 'erro');
    } finally {
      setOcupado(null);
    }
  }

  async function puxar() {
    setAtualizando(true);
    await recarregarCarrinho().catch(() => {});
    setAtualizando(false);
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[pad, { paddingBottom: 200, flexGrow: 1 }]}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={puxar} tintColor={color.text} />}
      >
        <View style={styles.head}>
          <Text style={type.title}>Seu carrinho</Text>
          <Text style={type.small}>{carrinho?.produtos.length ?? 0} itens</Text>
        </View>

        {itens.length === 0 ? (
          <Empty icon="bag-outline" title="Vazio por enquanto" text="As peças que você adicionar aparecem aqui.">
            <Button label="Ver a loja" variant="secondary" onPress={() => router.navigate('/')} />
          </Empty>
        ) : (
          itens.map(({ produto: p, qtd }) => (
            <Animated.View
              key={p.id}
              layout={layout}
              exiting={FadeOut.duration(160).reduceMotion(ReduceMotion.System)}
              style={styles.item}
            >
              <Pressable onPress={() => router.push({ pathname: '/produto/[id]', params: { id: String(p.id) } })}>
                <ProductImage uri={p.imageUrl} style={styles.thumb} />
              </Pressable>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={styles.name} numberOfLines={2}>{p.nome}</Text>
                <Text style={type.small}>
                  {qtd} × {moeda(precoFinal(p))}
                </Text>
                <View style={styles.actions}>
                  <Text style={type.price}>{moeda(precoFinal(p) * qtd)}</Text>
                  {ocupado === p.id ? (
                    <ActivityIndicator color={color.text} />
                  ) : (
                    <View style={{ flexDirection: 'row', gap: space.sm }}>
                      <Pressable
                        onPress={() => tirar(p.id)}
                        hitSlop={8}
                        style={styles.iconBtn}
                        accessibilityLabel={`Remover ${p.nome} do carrinho`}
                      >
                        <Ionicons name="trash-outline" size={16} color={color.muted} />
                      </Pressable>
                      <Pressable
                        onPress={() => mais(p.id)}
                        hitSlop={8}
                        disabled={(p.quantidade ?? 0) <= 0}
                        style={[styles.iconBtn, (p.quantidade ?? 0) <= 0 && { opacity: 0.35 }]}
                        accessibilityLabel={`Adicionar mais uma unidade de ${p.nome}`}
                      >
                        <Ionicons name="add" size={18} color={color.text} />
                      </Pressable>
                    </View>
                  )}
                </View>
              </View>
            </Animated.View>
          ))
        )}
      </ScrollView>

      {itens.length > 0 && (
        <View style={[styles.bar, { paddingBottom: space.md }]}>
          <View style={styles.totalRow}>
            <Text style={type.label}>Total</Text>
            <Text style={[type.price, { fontSize: 22 }]}>{moeda(soma)}</Text>
          </View>
          <Divider />
          <Button label="Fechar pedido" onPress={fechar} loading={ocupado === 'checkout'} disabled={ocupado !== null && ocupado !== 'checkout'} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  head: { paddingHorizontal: space.lg, paddingBottom: space.lg },
  item: {
    flexDirection: 'row',
    gap: space.md,
    marginHorizontal: space.lg,
    marginBottom: space.sm,
    padding: space.md,
    backgroundColor: color.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: color.divider,
  },
  thumb: { width: 84, borderRadius: 6 },
  name: { color: color.text, fontSize: 15, fontWeight: '600' },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', minHeight: 36 },
  iconBtn: { width: 36, height: 36, borderRadius: 8, borderWidth: 1, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: space.lg,
    gap: space.md,
    backgroundColor: color.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: color.divider,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  success: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.sm, padding: space.xl },
  checkSlot: { width: 72, height: 72, marginBottom: space.lg },
  check: { width: 72, height: 72, borderRadius: 36, backgroundColor: color.primary, alignItems: 'center', justifyContent: 'center' },
});
