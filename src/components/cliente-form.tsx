import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Switch, Text, View } from 'react-native';

import type { ClienteInput } from '@/lib/types';
import { MSG_SENHA, regexEmail, regexSenha, regexTelefone, type Erros } from '@/lib/validacao';

import { color, space, type } from './theme';
import { Button, Field } from './ui';

type Campo = keyof ClienteInput;

/** Formulário compartilhado por cadastro (POST /cliente) e edição (PATCH /cliente/{id}). */
export function ClienteForm({
  titulo,
  subtitulo,
  inicial,
  comSenha,
  comTermos,
  acao,
  onSubmit,
}: {
  titulo: string;
  subtitulo: string;
  inicial?: Partial<ClienteInput>;
  comSenha: boolean;
  /** Switch "Aceito os termos de uso" do cadastro original. */
  comTermos?: boolean;
  acao: string;
  /** Retorne { sucesso } para mostrar a mensagem no formulário; limpar zera os campos. */
  onSubmit: (dados: ClienteInput) => Promise<void | { sucesso: string; limpar?: boolean }>;
}) {
  const vazio: ClienteInput = {
    nome: inicial?.nome ?? '',
    email: inicial?.email ?? '',
    senha: '',
    telefone: inicial?.telefone ?? '',
    logradouro: inicial?.logradouro ?? '',
  };
  const [obj, setObj] = useState<ClienteInput>(vazio);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [aceito, setAceito] = useState(false);
  const [erros, setErros] = useState<Erros<Campo | 'aceito' | 'geral'>>({});
  const [enviando, setEnviando] = useState(false);

  const set = (c: Campo) => (v: string) => {
    setSucesso(null);
    setObj((o) => ({ ...o, [c]: v }));
  };

  async function enviar() {
    const e: typeof erros = {};
    if (!obj.nome.trim()) e.nome = 'Nome é obrigatório!';
    if (!regexEmail.test(obj.email.trim())) e.email = 'E-mail é obrigatório!';
    if (comSenha && !regexSenha.test(obj.senha)) e.senha = MSG_SENHA;
    if (!regexTelefone.test(obj.telefone.trim())) e.telefone = 'Informe um telefone válido! (ex: 99999-9999)';
    if (!obj.logradouro.trim()) e.logradouro = 'Informe um endereço completo!';
    if (comTermos && !aceito) e.aceito = 'Aceite os termos';
    setErros(e);
    if (Object.keys(e).length) return;

    setEnviando(true);
    setSucesso(null);
    try {
      const r = await onSubmit({ ...obj, nome: obj.nome.trim(), email: obj.email.trim(), telefone: obj.telefone.trim() });
      if (r) {
        setSucesso(r.sucesso);
        if (r.limpar) {
          setObj(vazio);
          setAceito(false);
        }
      }
    } catch (err) {
      setErros({ geral: err instanceof Error ? err.message : 'Não foi possível salvar.' });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: color.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: space.xxl }} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 4 }}>
          <Text style={type.title}>{titulo}</Text>
          <Text style={type.small}>{subtitulo}</Text>
        </View>

        <Field label="Nome" value={obj.nome} onChangeText={set('nome')} error={erros.nome} autoComplete="name" placeholder="Seu nome completo" />
        <Field
          label="E-mail"
          value={obj.email}
          onChangeText={set('email')}
          error={erros.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          placeholder="voce@exemplo.com"
        />
        {comSenha && (
          <Field
            label="Senha"
            value={obj.senha}
            onChangeText={set('senha')}
            error={erros.senha}
            hint={MSG_SENHA}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            placeholder="Crie uma senha forte"
          />
        )}
        <Field
          label="Telefone"
          value={obj.telefone}
          onChangeText={set('telefone')}
          error={erros.telefone}
          keyboardType="phone-pad"
          autoComplete="tel"
          placeholder="(11) 99999-9999"
        />
        <Field
          label="Endereço"
          value={obj.logradouro}
          onChangeText={set('logradouro')}
          error={erros.logradouro}
          multiline
          textAlignVertical="top"
          style={{ minHeight: 96 }}
          autoComplete="street-address"
          placeholder="Rua, número, bairro, cidade"
        />

        {comTermos && (
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Switch value={aceito} onValueChange={setAceito} trackColor={{ true: color.primary }} />
              <Text style={type.body}>Aceito os termos de uso</Text>
            </View>
            {erros.aceito ? <Text style={{ color: color.danger, fontSize: 13 }}>{erros.aceito}</Text> : null}
          </View>
        )}

        {erros.geral ? <Text style={{ color: color.danger, fontSize: 14 }}>{erros.geral}</Text> : null}
        {sucesso ? (
          <View accessibilityRole="alert" style={{ backgroundColor: '#E6F4EA', borderColor: '#A8D5B5', borderWidth: 1, borderRadius: 8, padding: 12 }}>
            <Text style={{ color: '#1E7B3A', fontSize: 15, fontWeight: '600' }}>{sucesso}</Text>
          </View>
        ) : null}
        <Button label={acao} onPress={enviar} loading={enviando} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
