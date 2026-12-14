// Guarda de origem do IPC desktop (auditoria 14/12, catálogo 26).
//
// Padrão forte (o mesmo do fotos-agrupa): só a janela principal, no
// frame principal, na origem do app pode usar o IPC. Antes, os handlers
// conferiam só `senderFrame.url.startsWith('file://')` — qualquer
// frame/arquivo local passaria — e `app:info` não conferia nada.
//
// Módulo puro (sem import de Electron) para ser testável no Vitest:
// o main passa `evento` e `mainWindow.webContents`; aqui só comparamos
// identidade do sender, frame principal e a URL parseada.

export interface IpcFrameLike {
  url?: string;
  /** WebFrameMain.parent: null no frame principal, frame pai no subframe. */
  parent?: unknown;
}

export interface IpcEventLike {
  sender: unknown;
  senderFrame?: IpcFrameLike | null;
}

/**
 * true somente se: o sender é exatamente o webContents da janela
 * principal, o frame remetente é o frame principal (sem pai) e a URL
 * parseada é o `dist/index.html` local do app (file:, sem host remoto,
 * sem userinfo). Prefixo de string não basta: `file://` de outro
 * arquivo, subframe ou outra janela são recusados.
 */
export function isTrustedIpcSender(
  evento: IpcEventLike,
  mainWebContents: unknown,
): boolean {
  if (mainWebContents === null || mainWebContents === undefined) return false;
  if (evento.sender !== mainWebContents) return false;

  const frame = evento.senderFrame;
  if (!frame || typeof frame.url !== 'string' || frame.url === '') return false;
  // Só o frame principal: subframe (iframe/webview) tem pai.
  if (frame.parent !== null && frame.parent !== undefined) return false;

  let url: URL;
  try {
    url = new URL(frame.url);
  } catch {
    return false;
  }
  if (url.protocol !== 'file:') return false;
  // file://host/... é caminho de rede (UNC/SMB) — nunca a origem do app.
  if (url.hostname !== '' && url.hostname !== 'localhost') return false;
  if (url.username !== '' || url.password !== '') return false;

  let pathname: string;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return false;
  }
  // A janela principal carrega exatamente dist/index.html (loadFile).
  return pathname === '/dist/index.html' || pathname.endsWith('/dist/index.html');
}
