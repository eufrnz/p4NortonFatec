import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PriceTag, ProductImage } from '@/components/product-card';
import { color, space, type } from '@/components/theme';
import { useToast } from '@/components/toast';
import { Button, Empty } from '@/components/ui';
import { mensagemDeErro } from '@/lib/api';
import { esgotado, temPromo } from '@/lib/format';
import { useStore } from '@/lib/store';

export default function ProdutoDetalhe() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { produtos, recarregarProdutos, cliente, carrinho, adicionar } = useStore();
  const [enviando, setEnviando] = useState(false);
  const [buscou, setBuscou] = useState(false);

  const p = produtos.find((x) => String(x.id) === id);
  const noCarrinho = carrinho?.produtos.filter((x) => String(x.id) === id).length ?? 0;

  // Não existe GET /produto/{id}: se abriu direto (deep link), carrega a lista.
  useEffect(() => {
    if (!p && !buscou) recarregarProdutos().finally(() => setBuscou(true));
  }, [p, buscou, recarregarProdutos]);

  if (!p) {
    return (
      <View style={styles.center}>
        {buscou ? <Empty icon="help-circle-outline" title="Produto não encontrado" /> : <ActivityIndicator color={color.text} />}
      </View>
    );
  }

  const out = esgotado(p);

  async function comprar() {
    if (!cliente) {
      router.push('/login');
      return;
    }
    setEnviando(true);
    try {
      await adicionar(p!.id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toast('Adicionado ao carrinho');
    } catch (e) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      toast(mensagemDeErro(e), 'erro');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <View style={styles.column}>
        <ProductImage uri={p.imageUrl} style={{ borderRadius: 8, margin: space.lg, marginBottom: 0 }} />
        <View style={styles.body}>
          <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
            {p.categoria ? <Text style={type.small}>{p.categoria}</Text> : null}
            {temPromo(p) && <Text style={styles.promo}>-{p.promo}%</Text>}
          </View>
          <Text style={type.title}>{p.nome}</Text>
          <PriceTag p={p} big />
          <Text style={[type.small, { color: out ? color.danger : color.muted }]}>
            {out ? 'Esgotado' : `${p.quantidade} em estoque`}
            {noCarrinho > 0 ? `  ·  ${noCarrinho} no seu carrinho` : ''}
          </Text>
          {p.descricao ? <Text style={[type.body, { color: color.muted, marginTop: space.md }]}>{p.descricao}</Text> : null}
        </View>
        </View>
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: insets.bottom + space.md }]}>
        <View style={styles.column}>
        <Button
          label={!cliente ? 'Entrar para comprar' : out ? 'Esgotado' : 'Adicionar ao carrinho'}
          icon={cliente && !out ? 'bag-add-outline' : undefined}
          onPress={comprar}
          loading={enviando}
          disabled={!!cliente && out}
        />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: color.bg },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  body: { padding: space.lg, gap: space.sm },
  promo: {
    backgroundColor: color.primary,
    color: color.onPrimary,
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    backgroundColor: color.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: color.divider,
  },
});
