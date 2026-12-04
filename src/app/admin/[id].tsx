import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';

import { ProductImage } from '@/components/product-card';
import { color, space } from '@/components/theme';
import { useToast } from '@/components/toast';
import { Button, Field } from '@/components/ui';
import { mensagemDeErro } from '@/lib/api';
import { useStore } from '@/lib/store';
import type { ProdutoInput } from '@/lib/types';
import type { Erros } from '@/lib/validacao';
import { fechar } from '@/lib/nav';

type Campos = 'nome' | 'valor' | 'promo' | 'quantidade' | 'categoria' | 'imageUrl' | 'descricao';

const numero = (s: string) => Number(s.replace(/\./g, '').replace(',', '.'));

export default function ProdutoForm() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const novo = id === 'novo';
  const { produtos, salvarProduto } = useStore();
  const toast = useToast();
  const p = novo ? undefined : produtos.find((x) => String(x.id) === id);

  const [f, setF] = useState<Record<Campos, string>>({
    nome: p?.nome ?? '',
    valor: p ? Number(p.valor).toFixed(2).replace('.', ',') : '',
    promo: p?.promo ? String(p.promo) : '',
    quantidade: p?.quantidade != null ? String(p.quantidade) : '',
    categoria: p?.categoria ?? '',
    imageUrl: p?.imageUrl ?? '',
    descricao: p?.descricao ?? '',
  });
  const [erros, setErros] = useState<Erros<Campos | 'geral'>>({});
  const [enviando, setEnviando] = useState(false);
  const set = (c: Campos) => (v: string) => setF((o) => ({ ...o, [c]: v }));

  async function salvar() {
    const e: typeof erros = {};
    const valor = numero(f.valor);
    const promo = f.promo.trim() ? Number(f.promo) : 0;
    const quantidade = Number(f.quantidade);
    if (!f.nome.trim()) e.nome = 'Informe o nome.';
    if (!(valor > 0)) e.valor = 'Informe um preço maior que zero.';
    if (!Number.isInteger(promo) || promo < 0 || promo > 99) e.promo = 'De 0 a 99 (%).';
    if (!Number.isInteger(quantidade) || quantidade < 0) e.quantidade = 'Número inteiro ≥ 0.';
    if (f.imageUrl.trim() && !/^https?:\/\//.test(f.imageUrl.trim())) e.imageUrl = 'Use uma URL http(s).';
    setErros(e);
    if (Object.keys(e).length) return;

    const input: ProdutoInput = {
      nome: f.nome.trim(),
      valor: Math.round(valor * 100) / 100,
      promo,
      quantidade,
      categoria: f.categoria.trim() || null,
      imageUrl: f.imageUrl.trim() || null,
      descricao: f.descricao.trim() || null,
    };

    setEnviando(true);
    try {
      await salvarProduto(input, p?.id);
      fechar();
      toast(novo ? 'Produto criado' : 'Produto atualizado');
    } catch (err) {
      setErros({ geral: mensagemDeErro(err) });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: color.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: novo ? 'Novo produto' : 'Editar produto' }} />
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xxl }} keyboardShouldPersistTaps="handled">
        <ProductImage uri={f.imageUrl.trim() || null} style={{ width: 120, alignSelf: 'center', borderRadius: 8 }} />
        <Field label="Nome" value={f.nome} onChangeText={set('nome')} error={erros.nome} placeholder="Moletom Oversized Preto" />
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <View style={{ flex: 1 }}>
            <Field label="Preço (R$)" value={f.valor} onChangeText={set('valor')} error={erros.valor} keyboardType="decimal-pad" placeholder="199,90" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Promo (%)" value={f.promo} onChangeText={set('promo')} error={erros.promo} keyboardType="number-pad" placeholder="0" />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <View style={{ flex: 1 }}>
            <Field label="Estoque" value={f.quantidade} onChangeText={set('quantidade')} error={erros.quantidade} keyboardType="number-pad" placeholder="10" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Categoria" value={f.categoria} onChangeText={set('categoria')} placeholder="Moletom" />
          </View>
        </View>
        <Field
          label="URL da imagem"
          value={f.imageUrl}
          onChangeText={set('imageUrl')}
          error={erros.imageUrl}
          autoCapitalize="none"
          keyboardType="url"
          placeholder="https://…"
        />
        <Field
          label="Descrição"
          value={f.descricao}
          onChangeText={set('descricao')}
          multiline
          textAlignVertical="top"
          style={{ minHeight: 110 }}
          placeholder="Tecido, modelagem, detalhes"
        />
        {erros.geral ? <Text style={{ color: color.danger, fontSize: 14 }}>{erros.geral}</Text> : null}
        <Button label={novo ? 'Criar produto' : 'Salvar'} onPress={salvar} loading={enviando} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
