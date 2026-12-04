import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { ProductImage } from '@/components/product-card';
import { color, space, type } from '@/components/theme';
import { useToast } from '@/components/toast';
import { Button, Empty } from '@/components/ui';
import { mensagemDeErro } from '@/lib/api';
import { confirmar } from '@/lib/confirm';
import { moeda } from '@/lib/format';
import { useStore } from '@/lib/store';
import type { Produto } from '@/lib/types';

export default function AdminProdutos() {
  const { produtos, recarregarProdutos, excluirProduto } = useStore();
  const toast = useToast();
  const [carregando, setCarregando] = useState(produtos.length === 0);
  const [atualizando, setAtualizando] = useState(false);
  const [excluindo, setExcluindo] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      recarregarProdutos()
        .catch((e) => toast(mensagemDeErro(e), 'erro'))
        .finally(() => setCarregando(false));
    }, [recarregarProdutos, toast]),
  );

  async function excluir(p: Produto) {
    if (!(await confirmar('Excluir produto?', `"${p.nome}" sai da vitrine.`, 'Excluir'))) return;
    setExcluindo(p.id);
    try {
      await excluirProduto(p.id);
      toast('Produto excluído');
    } catch (e) {
      // Produto em carrinho/pedido tem FK: o banco recusa a exclusão.
      toast(mensagemDeErro(e) + ' Ele pode estar em um carrinho ou pedido.', 'erro');
    } finally {
      setExcluindo(null);
    }
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable onPress={() => router.push({ pathname: '/admin/[id]', params: { id: 'novo' } })} hitSlop={12} accessibilityLabel="Novo produto">
              <Ionicons name="add" size={26} color={color.text} />
            </Pressable>
          ),
        }}
      />
      {carregando ? (
        <ActivityIndicator color={color.text} style={{ marginTop: space.xxl }} />
      ) : (
        <FlatList
          data={produtos}
          keyExtractor={(p) => String(p.id)}
          contentContainerStyle={{ paddingBottom: space.xxl, flexGrow: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              tintColor={color.text}
              onRefresh={async () => {
                setAtualizando(true);
                await recarregarProdutos().catch(() => {});
                setAtualizando(false);
              }}
            />
          }
          ListEmptyComponent={
            <Empty icon="cube-outline" title="Nenhum produto" text="Cadastre a primeira peça da vitrine.">
              <Button label="Novo produto" onPress={() => router.push({ pathname: '/admin/[id]', params: { id: 'novo' } })} />
            </Empty>
          }
          renderItem={({ item: p }) => (
            <PressableScale
              scaleTo={0.98}
              onPress={() => router.push({ pathname: '/admin/[id]', params: { id: String(p.id) } })}
              style={styles.row}
            >
              <ProductImage uri={p.imageUrl} style={{ width: 56, borderRadius: 6 }} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.name} numberOfLines={1}>{p.nome}</Text>
                <Text style={type.small} numberOfLines={1}>
                  {moeda(Number(p.valor))} · {p.quantidade ?? 0} un.{p.categoria ? ` · ${p.categoria}` : ''}
                  {p.promo ? ` · -${p.promo}%` : ''}
                </Text>
              </View>
              {excluindo === p.id ? (
                <ActivityIndicator color={color.text} />
              ) : (
                <Pressable onPress={() => excluir(p)} hitSlop={10} style={styles.del} accessibilityLabel={`Excluir ${p.nome}`}>
                  <Ionicons name="trash-outline" size={18} color={color.danger} />
                </Pressable>
              )}
            </PressableScale>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: color.divider,
    backgroundColor: color.surface,
  },
  name: { color: color.text, fontSize: 15, fontWeight: '600' },
  del: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
