// Validação do remetente IPC e das permissões do Electron (ESP-08,
// baseline A159; Electron security checklist, item 17: validar o
// remetente de toda mensagem IPC). Módulo puro, sem importar o
// Electron: o processo main injeta a URL própria e o remetente
// esperado, e registra no ipcMain exatamente o canal protegido criado
// aqui. O teste automatizado chama esse mesmo canal com origem
// estranha, quadro embutido e argumento fora do esquema.

interface QuadroRemetente {
  url?: string;
  parent?: unknown;
}

export interface EventoIpc {
  sender?: unknown;
  senderFrame?: QuadroRemetente | null;
}

type ResultadoEsquema<T> =
  | { success: true; data: T }
  | { success: false };

export interface Esquema<T> {
  safeParse: (valor: unknown) => ResultadoEsquema<T>;
}

/** URL sem fragmento nem consulta: rota interna não muda a origem. */
export function urlSemFragmento(url: string): string {
  const corte = url.search(/[#?]/);
  return corte === -1 ? url : url.slice(0, corte);
}

/**
 * Remetente confiável: quadro principal (sem quadro pai), URL
 * exatamente a do próprio app e, quando o main informa, o mesmo
 * webContents da janela principal. Quadro embutido, origem estranha,
 * quadro ausente e remetente diferente são recusados.
 */
export function remetenteConfiavel(
  evento: EventoIpc,
  urlPropria: string,
  senderEsperado?: unknown,
): boolean {
  const quadro = evento.senderFrame;
  if (!quadro || quadro.parent != null) return false;
  if (senderEsperado !== undefined && evento.sender !== senderEsperado) return false;
  return urlSemFragmento(quadro.url ?? '') === urlPropria;
}

/** Permissão concedida só se nomeada como estritamente necessária. */
export function permissaoConcedida(
  permissao: string,
  permissoesNecessarias: readonly string[],
): boolean {
  return permissoesNecessarias.includes(permissao);
}

/** Canal sem argumento: qualquer argumento é fora do esquema. */
export const esquemaSemArgumentos: Esquema<[]> = {
  safeParse: (valor) =>
    Array.isArray(valor) && valor.length === 0
      ? { success: true, data: [] }
      : { success: false },
};

/** Canal de um argumento validado pelo esquema do domínio (Zod). */
export function esquemaDeUmArgumento<T>(esquema: Esquema<T>): Esquema<[T]> {
  return {
    safeParse: (valor) => {
      if (!Array.isArray(valor) || valor.length !== 1) return { success: false };
      const resultado = esquema.safeParse(valor[0]);
      return resultado.success
        ? { success: true, data: [resultado.data] }
        : { success: false };
    },
  };
}

/** Canal de um texto não vazio com teto de tamanho. */
export function esquemaDeTextoNaoVazio(limite: number): Esquema<[string]> {
  return esquemaDeUmArgumento<string>({
    safeParse: (valor): ResultadoEsquema<string> =>
      typeof valor === 'string' && valor.length > 0 && valor.length <= limite
        ? { success: true, data: valor }
        : { success: false },
  });
}

/** Canal de dois textos não vazios, cada um com teto de tamanho. */
export function esquemaDeDoisTextosNaoVazios(
  limitePrimeiro: number,
  limiteSegundo: number,
): Esquema<[string, string]> {
  return {
    safeParse: (valor) => {
      if (!Array.isArray(valor) || valor.length !== 2) return { success: false };
      const [primeiro, segundo] = valor;
      if (typeof primeiro !== 'string' || primeiro.length === 0 || primeiro.length > limitePrimeiro) {
        return { success: false };
      }
      if (typeof segundo !== 'string' || segundo.length === 0 || segundo.length > limiteSegundo) {
        return { success: false };
      }
      return { success: true, data: [primeiro, segundo] };
    },
  };
}

export interface OpcoesCanal<R, A extends unknown[] = unknown[]> {
  urlPropria: string | (() => string);
  senderEsperado?: () => unknown;
  esquema?: Esquema<A>;
  recusa: R;
  lancarNaRecusa?: boolean;
  mensagemRecusa?: string;
}

/**
 * Envolve o handler do canal: remetente e esquema conferidos antes de
 * executar qualquer efeito. Recusa devolve o valor de recusa do canal
 * ou lança, conforme o contrato que o renderer já conhece.
 */
export function canalProtegido<A extends unknown[], R>(
  opcoes: OpcoesCanal<R, A>,
  handler: (evento: EventoIpc, ...argumentos: A) => R | Promise<R>,
): (evento: EventoIpc, ...argumentos: unknown[]) => Promise<R> {
  return async (evento, ...argumentos) => {
    const urlPropria = typeof opcoes.urlPropria === 'function'
      ? opcoes.urlPropria()
      : opcoes.urlPropria;
    const senderEsperado = opcoes.senderEsperado ? opcoes.senderEsperado() : undefined;
    let argumentosValidados: unknown[] = argumentos;
    let valido = remetenteConfiavel(evento, urlPropria, senderEsperado);
    if (valido && opcoes.esquema) {
      const resultado = opcoes.esquema.safeParse(argumentos);
      if (resultado.success) argumentosValidados = resultado.data;
      else valido = false;
    }
    if (!valido) {
      if (opcoes.lancarNaRecusa) {
        throw new Error(opcoes.mensagemRecusa ?? 'Origem IPC não autorizada.');
      }
      return opcoes.recusa;
    }
    return handler(evento, ...(argumentosValidados as A));
  };
}


/**
 * Endereço externo que o desktop pode abrir no navegador do sistema
 * (ESP-11, 2026-12-28, OWASP WSTG-CLNT-04): lista permitida exata de
 * esquema, hospedeiro e caminho. Destino estranho, subdomínio
 * parecido, esquema diferente e endereço inválido são recusados, e
 * nada é normalizado para um destino que quem clicou não pediu.
 */
export function urlExternaPermitida(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || u.username !== '' || u.password !== '') {
      return false;
    }
    if (
      u.hostname === 'github.com' &&
      (u.pathname === '/ManoelVictorD/material-certo' ||
        u.pathname.startsWith('/ManoelVictorD/material-certo/'))
    ) {
      return true;
    }
    return (
      u.hostname === 'www.lexml.gov.br' &&
      u.pathname === '/urn/urn:lex:br:federal:lei:2013-11-26;12886'
    );
  } catch {
    return false;
  }
}

/**
 * Trava de encerramento do desktop (ESP-10, 2026-12-28): quando o
 * fechamento do aplicativo começa, nenhuma gravação nova de estado
 * é aceita pelo IPC. A gravação síncrona e atômica já em curso
 * termina antes, porque ela roda inteira numa chamada só.
 */
export interface TravaEncerramento {
  iniciarFechamento: () => void;
  fechando: () => boolean;
  podeGravarEstado: () => boolean;
}

export function criarTravaEncerramento(): TravaEncerramento {
  let fechando = false;
  return {
    iniciarFechamento: () => {
      fechando = true;
    },
    fechando: () => fechando,
    podeGravarEstado: () => !fechando,
  };
}
