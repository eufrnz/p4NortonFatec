
import { ClienteForm } from '@/components/cliente-form';
import { useToast } from '@/components/toast';
import { Empty } from '@/components/ui';
import { useStore } from '@/lib/store';
import { fechar } from '@/lib/nav';

export default function EditarPerfil() {
  const { cliente, atualizarConta } = useStore();
  const toast = useToast();
  if (!cliente) return <Empty icon="person-outline" title="Entre na sua conta" />;

  return (
    <ClienteForm
      titulo="Editar perfil"
      subtitulo="Atualize seus dados de contato e entrega."
      inicial={cliente}
      comSenha={false}
      acao="Salvar alterações"
      onSubmit={async ({ senha: _ignorada, ...dados }) => {
        await atualizarConta(dados);
        fechar();
        toast('Perfil atualizado');
      }}
    />
  );
}
