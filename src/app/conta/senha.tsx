import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';

import { color, space, type } from '@/components/theme';
import { useToast } from '@/components/toast';
import { Button, Empty, Field } from '@/components/ui';
import { mensagemDeErro } from '@/lib/api';
import { useStore } from '@/lib/store';
import { MSG_SENHA, regexSenha, type Erros } from '@/lib/validacao';
import { fechar } from '@/lib/nav';

export default function AlterarSenha() {
  const { cliente, alterarSenha } = useStore();
  const toast = useToast();
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [repetir, setRepetir] = useState('');
  const [erros, setErros] = useState<Erros<'atual' | 'nova' | 'repetir' | 'geral'>>({});
  const [enviando, setEnviando] = useState(false);

  if (!cliente) return <Empty icon="key-outline" title="Entre na sua conta" />;

  async function salvar() {
    const e: typeof erros = {};
    if (atual !== cliente!.senha) e.atual = 'Senha atual incorreta.';
    if (!regexSenha.test(nova)) e.nova = MSG_SENHA;
    else if (nova === atual) e.nova = 'A nova senha precisa ser diferente.';
    if (repetir !== nova) e.repetir = 'As senhas não conferem.';
    setErros(e);
    if (Object.keys(e).length) return;

    setEnviando(true);
    try {
      await alterarSenha(nova);
      fechar();
      toast('Senha alterada');
    } catch (err) {
      setErros({ geral: mensagemDeErro(err) });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: color.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 4 }}>
          <Text style={type.title}>Alterar senha</Text>
          <Text style={type.small}>{MSG_SENHA}</Text>
        </View>
        <Field label="Senha atual" value={atual} onChangeText={setAtual} error={erros.atual} secureTextEntry autoCapitalize="none" autoComplete="current-password" />
        <Field label="Nova senha" value={nova} onChangeText={setNova} error={erros.nova} secureTextEntry autoCapitalize="none" autoComplete="new-password" />
        <Field label="Repita a nova senha" value={repetir} onChangeText={setRepetir} error={erros.repetir} secureTextEntry autoCapitalize="none" autoComplete="new-password" onSubmitEditing={salvar} />
        {erros.geral ? <Text style={{ color: color.danger, fontSize: 14 }}>{erros.geral}</Text> : null}
        <Button label="Alterar senha" onPress={salvar} loading={enviando} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
