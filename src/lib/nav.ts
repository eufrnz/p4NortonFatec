import { router } from 'expo-router';

/** Fecha o modal; se a tela foi aberta direto pela URL (sem histórico), vai para a Home. */
export function fechar() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}
