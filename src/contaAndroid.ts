/**
 * N4 parte 1: a conta Google dentro do app Android.
 *
 * O Google bloqueia o login do navegador dentro de um app; lá, quem pede o acesso é o próprio Android
 * (`android/…/ContaGooglePlugin.java`). No site nada disto roda, e a biblioteca do Capacitor nem é baixada.
 * O acesso dado uma vez é renovado sem janela: no app Android, "o acesso venceu" quase não aparece.
 */

/** O que o lado Android sabe fazer. */
export interface ContaGoogle {
  /** Pede o acesso. Com `janela: false`, só devolve o que já foi permitido, sem mostrar nada; `escolher` sempre pergunta a conta. */
  entrar(o: { scopes: string[]; email: string; janela: boolean; escolher: boolean }): Promise<{ token: string; scopes: string[] }>;
  /** Faz o Android esquecer um acesso vencido, para dar um novo no próximo pedido. */
  esquecer(o: { token: string }): Promise<void>;
}

/** Está rodando dentro do app Android (e não no site)? */
export const noAppAndroid = (): boolean =>
  (globalThis as { Capacitor?: { getPlatform?: () => string } }).Capacitor?.getPlatform?.() === 'android';

/**
 * Por quanto tempo usar o acesso antes de pedir de novo. O Android guarda e renova o acesso, mas não diz quando vence:
 * perguntar de novo é rápido e não mostra nada.
 */
export const ACESSO_ANDROID = 5 * 60_000;

/** Por que não deu para entrar. `janela`: precisa de um toque da pessoa. */
export type FalhaLogin = 'janela' | 'cancelado' | 'internet' | 'recusado' | 'erro';

export class LoginError extends Error {
  falha: FalhaLogin;
  /** Número do erro do Google (0 = sem número). */
  codigo: number;
  constructor(falha: FalhaLogin, message: string, codigo = 0) {
    super(message);
    this.falha = falha;
    this.codigo = codigo;
  }
}

const FALHAS: Record<string, FalhaLogin> = { JANELA: 'janela', CANCELADO: 'cancelado', SEM_INTERNET: 'internet', RECUSADO: 'recusado' };

/** Traduz o erro que veio do Android. */
export function lerFalha(e: unknown): LoginError {
  if (e instanceof LoginError) return e;
  const x = (e ?? {}) as { code?: string; message?: string; data?: { codigo?: number } };
  return new LoginError(FALHAS[x.code ?? ''] ?? 'erro', x.message || 'Erro sem descrição', x.data?.codigo ?? 0);
}

/** Texto para a pessoa, com o número do Google: sem ele não dá para saber o que faltou no cadastro. */
export function textoFalha(e: LoginError): string {
  const numero = e.codigo ? ` (código ${e.codigo})` : '';
  switch (e.falha) {
    case 'internet':
      return 'Sem internet para falar com o Google. Conecte e tente de novo.';
    case 'recusado':
      return `O Google não reconheceu este app${numero}. Confira no painel do Google o nome do pacote e a impressão da chave.`;
    case 'cancelado':
    case 'janela':
      return `O login foi fechado antes de terminar${numero}. Tente de novo.`;
    default:
      return `O login do Google não funcionou${numero}: ${e.message}`;
  }
}

let ponte: Promise<{ conta: ContaGoogle }> | null = null;
/** Liga com o lado Android. Vai dentro de um objeto porque a ponte do Capacitor não pode ser devolvida por uma promessa. */
function ligar(): Promise<{ conta: ContaGoogle }> {
  ponte ??= import('@capacitor/core').then((m) => ({ conta: m.registerPlugin<ContaGoogle>('ContaGoogle') }));
  return ponte;
}

/**
 * Pede o acesso ao Google. Sem janela, se faltar alguma permissão, tenta de novo só com a `essencial` (Drive):
 * assim, quem não deu a agenda neste celular continua sincronizando os dados.
 */
export async function pedirAcesso(o: { scopes: string[]; essencial: string; email: string; janela: boolean; escolher?: boolean }, conta?: ContaGoogle): Promise<{ token: string; scopes: string[] }> {
  const c = conta ?? (await ligar()).conta;
  const pedir = async (scopes: string[]) => {
    try {
      return await c.entrar({ scopes, email: o.email, janela: o.janela, escolher: o.escolher === true });
    } catch (e) {
      throw lerFalha(e);
    }
  };
  try {
    return await pedir(o.scopes);
  } catch (e) {
    if (!o.janela && lerFalha(e).falha === 'janela' && o.scopes.length > 1) return pedir([o.essencial]);
    throw e;
  }
}

/** O Drive recusou o acesso (venceu): esquece, para o próximo pedido trazer um novo. */
export async function esquecerAcesso(token: string, conta?: ContaGoogle): Promise<void> {
  try {
    await (conta ?? (await ligar()).conta).esquecer({ token });
  } catch {
    /* sem isso o Android ainda pode dar o mesmo acesso; a sincronização avisa */
  }
}
