import * as Haptics from 'expo-haptics';

import { ClienteForm } from '@/components/cliente-form';
import { useToast } from '@/components/toast';
import { CADASTRO_OK, useStore } from '@/lib/store';

export default function Cadastro() {
  const { cadastrar } = useStore();
  const toast = useToast();

  return (
    <ClienteForm
      titulo="Cadastro"
      subtitulo="Preencha seus dados para gravar o cadastro."
      comSenha
      comTermos
      acao="Gravar"
      onSubmit={async (dados) => {
        // POST /api/cliente/ (ou /cliente no EcommerceBackEnd)
        await cadastrar(dados);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        toast(CADASTRO_OK);
        return { sucesso: CADASTRO_OK, limpar: true };
      }}
    />
  );
}
