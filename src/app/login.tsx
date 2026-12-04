import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';

import { color, space, type } from '@/components/theme';
import { useToast } from '@/components/toast';
import { Button, Field } from '@/components/ui';
import { mensagemDeErro } from '@/lib/api';
import { useStore } from '@/lib/store';
import { regexEmail, type Erros } from '@/lib/validacao';

export default function Login() {
  const { login } = useStore();
  const toast = useToast();
  const senhaRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erros, setErros] = useState<Erros<'email' | 'senha' | 'geral'>>({});
  const [enviando, setEnviando] = useState(false);

  async function entrar() {
    const e: typeof erros = {};
    if (!regexEmail.test(email.trim())) e.email = 'E-mail inválido';
    if (!senha) e.senha = 'Informe a senha';
    setErros(e);
    if (Object.keys(e).length) return;

    setEnviando(true);
    try {
      await login(email, senha);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Atividade: login válido redireciona para o cadastro.
      router.replace('/cadastro');
      toast('Login realizado');
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setErros({ geral: mensagemDeErro(err) });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: color.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }} keyboardShouldPersistTaps="handled">
        <View style={{ gap: 4 }}>
          <Text style={type.title}>Faça seu login</Text>
          <Text style={type.body}>Preencha seus dados abaixo:</Text>
        </View>

        <Field
          label="E-mail"
          value={email}
          onChangeText={setEmail}
          error={erros.email}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          onSubmitEditing={() => senhaRef.current?.focus()}
          placeholder="voce@exemplo.com"
        />
        <Field
          ref={senhaRef}
          label="Senha"
          value={senha}
          onChangeText={setSenha}
          error={erros.senha}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={entrar}
          placeholder="Sua senha"
        />

        {erros.geral ? <Text style={{ color: color.danger, fontSize: 14 }}>{erros.geral}</Text> : null}

        <Button label="Entrar" onPress={entrar} loading={enviando} />
        <Text style={[type.body, { marginTop: space.sm }]}>Ainda não tem cadastro?</Text>
        <Button label="Novo cadastro" variant="secondary" onPress={() => router.replace('/cadastro')} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
