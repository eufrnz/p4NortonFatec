import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import { ProductCard } from '@/components/product-card';
import { color, EASE_OUT, space, type } from '@/components/theme';
import { Button, Empty } from '@/components/ui';
import { API_URL, mensagemDeErro, produtoApi } from '@/lib/api';
import { useStore } from '@/lib/store';
import type { Produto } from '@/lib/types';

export default function Loja() {
  const { width } = useWindowDimensions();
  const colunas = width < 600 ? 2 : width < 900 ? 3 : width < 1280 ? 4 : 5;
  const { produtos, recarregarProdutos, cliente } = useStore();
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState<string | null>(null);
  const [filtrados, setFiltrados] = useState<Produto[] | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const categorias = useMemo(
    () => [...new Set(produtos.map((p) => p.categoria?.trim()).filter((c): c is string => !!c))].sort(),
    [produtos],
  );

  async function carregar() {
    try {
      await recarregarProdutos();
      setErro(null);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    recarregarProdutos()
      .then(() => setErro(null))
      .catch((e) => setErro(mensagemDeErro(e)))
      .finally(() => setCarregando(false));
  }, [recarregarProdutos]);

  // Busca por nome (GET /produto/{nome}) e categoria (GET /produto/produtoCategoria/{categoria}).
  useEffect(() => {
    const termo = busca.trim();
    if (!termo && !categoria) return;
    let vivo = true;
    const t = setTimeout(async () => {
      try {
        let lista = categoria ? await produtoApi.listarPorCategoria(categoria) : await produtoApi.buscarPorNome(termo);
        if (categoria && termo) lista = lista.filter((p) => p.nome.toLowerCase().includes(termo.toLowerCase()));
        if (vivo) setFiltrados(lista);
      } catch (e) {
        if (vivo) setErro(mensagemDeErro(e));
      }
    }, termo ? 280 : 0);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [busca, categoria, produtos]);

  const filtrando = busca.trim().length > 0 || categoria !== null;
  const lista = filtrando ? (filtrados ?? []) : produtos;

  async function puxar() {
    setAtualizando(true);
    await carregar();
    setAtualizando(false);
  }

  const header = (
    <View style={{ paddingTop: space.lg, gap: space.lg, paddingBottom: space.lg }}>
      <View style={{ paddingHorizontal: space.lg }}>
        <Text style={type.display}>{cliente ? `Bem-vindo, ${cliente.nome.split(' ')[0]}!` : 'Bem-vindo!'}</Text>
        <Text style={type.body}>Confira os produtos da loja.</Text>
      </View>

      <View style={styles.search}>
        <Ionicons name="search" size={18} color={color.muted} />
        <TextInput
          value={busca}
          onChangeText={setBusca}
          placeholder="Buscar peças"
          placeholderTextColor={color.faint}
          selectionColor={color.primary}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Buscar produtos pelo nome"
        />
        {busca.length > 0 && (
          <Pressable onPress={() => setBusca('')} hitSlop={12} accessibilityLabel="Limpar busca">
            <Ionicons name="close-circle" size={18} color={color.muted} />
          </Pressable>
        )}
      </View>

      {categorias.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {[null, ...categorias].map((c) => {
            const ativo = categoria === c;
            return (
              <Pressable
                key={c ?? 'todos'}
                onPress={() => setCategoria(c)}
                accessibilityRole="button"
                accessibilityState={{ selected: ativo }}
                style={[styles.chip, ativo && styles.chipOn]}
              >
                <Text style={[styles.chipText, ativo && { color: color.onPrimary }]}>{c ?? 'Tudo'}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>
  );

  if (carregando) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={color.text} />
      </View>
    );
  }

  if (erro && produtos.length === 0) {
    return (
      <View style={styles.center}>
        <Empty icon="cloud-offline-outline" title="Loja offline" text={`${erro}\nVerifique se o backend está rodando em ${API_URL}.`}>
          <Button label="Tentar de novo" onPress={() => { setCarregando(true); carregar(); }} />
        </Empty>
      </View>
    );
  }

  return (
    <Animated.View style={{ flex: 1 }} entering={FadeIn.duration(220).easing(EASE_OUT).reduceMotion(ReduceMotion.System)}>
      <FlatList
        data={lista}
        keyExtractor={(p) => String(p.id)}
        key={colunas}
        numColumns={colunas}
        ListHeaderComponent={header}
        columnWrapperStyle={{ gap: space.md, paddingHorizontal: space.lg }}
        renderItem={({ item }) => <ProductCard p={item} colunas={colunas} />}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={puxar} tintColor={color.text} />}
        ListEmptyComponent={
          <Empty
            icon="shirt-outline"
            title={busca || categoria ? 'Nada por aqui' : 'Vitrine vazia'}
            text={busca || categoria ? 'Tente outro termo ou categoria.' : 'Cadastre produtos em Conta → Gerenciar produtos.'}
          />
        }
        contentContainerStyle={{ paddingBottom: space.xxl, flexGrow: 1 }}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: color.bg },
  search: {
    marginHorizontal: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.line,
    borderRadius: 8,
    paddingHorizontal: space.md,
    minHeight: 46,
  },
  searchInput: { flex: 1, color: color.text, fontSize: 16, paddingVertical: space.sm },
  chips: { gap: space.sm, paddingHorizontal: space.lg },
  chip: { borderWidth: 1, borderColor: color.line, backgroundColor: color.surface, borderRadius: 17, paddingHorizontal: space.md, minHeight: 34, justifyContent: 'center' },
  chipOn: { backgroundColor: color.primary, borderColor: color.primary },
  chipText: { color: color.text, fontSize: 14, fontWeight: '600' },
});
