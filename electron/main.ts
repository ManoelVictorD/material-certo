// Material Certo — processo main do Electron.
//
// O estado (filhos, listas, preços pesquisados) vive num único arquivo
// JSON na pasta de dados do usuário, gravado de forma atômica. O renderer
// nunca toca o disco: toda leitura/escrita passa por IPC com validação
// Zod aqui no main (baseline D2 — nunca se confia no renderer). Nenhuma
// requisição de rede é feita pelo app.

import { app, BrowserWindow, crashReporter, ipcMain, session, shell } from 'electron';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { estadoSchema } from '../src/lib/validate';
import { isTrustedIpcSender } from '../src/lib/ipcGuard';

// Relatório de falha local (A128, ESP-08): o minidump fica no disco do
// usuário, na pasta de dados do app. uploadToServer false significa
// nenhum envio, nunca; envio futuro só com opt-in explícito do usuário,
// que não existe hoje. Nada sai da máquina.
crashReporter.start({ submitURL: '', uploadToServer: false, compress: true });

const LIMITE_ESTADO_BYTES = 64 * 1024 * 1024;

function caminhoEstado(): string {
  const dir = app.getPath('userData');
  mkdirSync(dir, { recursive: true });
  return join(dir, 'material-certo-estado.json');
}

// Janela principal: o IPC só aceita o webContents dela, no frame
// principal, na origem do app (src/lib/ipcGuard.ts — padrão forte
// sender+frame+origem, auditoria 14/12).
let janelaPrincipal: BrowserWindow | null = null;

function criarJanela(): void {
  const janela = new BrowserWindow({
    width: 1220,
    height: 860,
    minWidth: 900,
    minHeight: 620,
    title: 'Material Certo',
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  // Nunca navegar para fora nem abrir janela nova a partir do renderer.
  janela.webContents.on('will-navigate', (evento) => evento.preventDefault());
  janela.webContents.setWindowOpenHandler(({ url }) => {
    // Parse de URL com host+path exatos (prefixo de string não basta).
    try {
      const u = new URL(url);
      const permitido =
        (u.protocol === 'https:' && u.hostname === 'github.com' &&
          u.pathname.startsWith('/ManoelVictorD/material-certo')) ||
        (u.protocol === 'https:' && u.hostname === 'www.lexml.gov.br' &&
          u.pathname === '/urn/urn:lex:br:federal:lei:2013-11-26;12886');
      if (permitido) void shell.openExternal(u.toString());
    } catch { /* URL inválida: nega */ }
    return { action: 'deny' };
  });

  janelaPrincipal = janela;
  janela.on('closed', () => {
    if (janelaPrincipal === janela) janelaPrincipal = null;
  });
  void janela.loadFile(join(__dirname, '..', '..', 'dist', 'index.html'));
}

function remetenteConfiavel(evento: Electron.IpcMainInvokeEvent): boolean {
  return isTrustedIpcSender(evento, janelaPrincipal?.webContents ?? null);
}

// Instância única (ESP-08): segunda abertura foca a janela existente;
// duas instancias gravando o mesmo estado gerariam corrida e perda.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (janelaPrincipal) {
      if (janelaPrincipal.isMinimized()) janelaPrincipal.restore();
      janelaPrincipal.focus();
    }
  });

app.whenReady().then(() => {
  // Nenhuma permissão de dispositivo/mídia é concedida ao renderer.
  session.defaultSession.setPermissionRequestHandler((_wc, _permissao, callback) => callback(false));
  // CSP também por header na sessão do desktop (defesa em profundidade;
  // a meta CSP do index.html continua valendo na demo web).
  session.defaultSession.webRequest.onHeadersReceived((detalhes, callback) => {
    callback({
      responseHeaders: {
        ...detalhes.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        ],
        'X-Content-Type-Options': ['nosniff'],
        'Referrer-Policy': ['no-referrer'],
      },
    });
  });

  ipcMain.handle('estado:carregar', (evento) => {
    if (!remetenteConfiavel(evento)) return null;
    const caminho = caminhoEstado();
    if (!existsSync(caminho)) return null;
    try {
      const bruto = readFileSync(caminho, 'utf-8');
      if (bruto.length > LIMITE_ESTADO_BYTES) return null;
      const parsed = estadoSchema.safeParse(JSON.parse(bruto));
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  });

  ipcMain.handle('estado:salvar', (evento, estado: unknown) => {
    if (!remetenteConfiavel(evento)) return false;
    const parsed = estadoSchema.safeParse(estado);
    if (!parsed.success) return false;
    const conteudo = JSON.stringify(parsed.data);
    if (conteudo.length > LIMITE_ESTADO_BYTES) return false;
    const caminho = caminhoEstado();
    // Temporário com nome aleatório e flag wx (O_EXCL): symlink
    // plantado no caminho previsível não é seguido.
    const temporario = `${caminho}.${randomBytes(8).toString('hex')}.tmp`;
    try {
      writeFileSync(temporario, conteudo, { encoding: 'utf-8', mode: 0o600, flag: 'wx' });
      renameSync(temporario, caminho); // escrita atômica
      return true;
    } catch {
      try { rmSync(temporario, { force: true }); } catch { /* já era */ }
      return false;
    }
  });

  ipcMain.handle('app:info', (evento) => {
    if (!remetenteConfiavel(evento)) return null;
    return {
      version: app.getVersion(),
      platform: process.platform,
    };
  });

  criarJanela();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) criarJanela();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
}
