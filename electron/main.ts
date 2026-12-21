// Material Certo — processo main do Electron.
//
// O estado (filhos, listas, preços pesquisados) vive num único arquivo
// JSON na pasta de dados do usuário, gravado de forma atômica. O renderer
// nunca toca o disco: toda leitura/escrita passa por IPC com validação
// Zod aqui no main (baseline D2 — nunca se confia no renderer). A única rede do app empacotado é a checagem de
// atualização nas Releases do GitHub (verificarAtualizacoes).

import { app, BrowserWindow, crashReporter, ipcMain, session, shell } from 'electron';
import { autoUpdater } from 'electron-updater';
import {
  canalProtegido, esquemaDeUmArgumento, esquemaSemArgumentos,
  permissaoConcedida, urlSemFragmento,
} from '../src/lib/ipcSeguranca';
import { instalarProtocoloApp, registrarEsquemaApp, URL_APP } from './protocolo';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { estadoSchema } from '../src/lib/validate';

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

let janelaPrincipal: BrowserWindow | null = null;

// ESP-08 (A159): nenhuma permissão de plataforma é estritamente
// necessária ao produto. Sem câmera, microfone, geolocalização,
// notificação, área de transferência nem dispositivo: arquivo entra e
// sai pelo IPC validado e pelos diálogos nativos. A lista vazia é a
// decisão nomeada; permissão nova só entra aqui com necessidade provada.
const PERMISSOES_NECESSARIAS: readonly string[] = [];

function urlPropria(): string {
  return URL_APP;
}

function senderEsperado(): unknown {
  return janelaPrincipal?.webContents ?? null;
}

// Permissão negada por padrão (ESP-08): pedido e checagem síncrona só
// passam para permissão nomeada acima, no quadro principal e na URL
// própria. Todo o resto, inclusive origem estranha e quadro embutido,
// recebe não.
function registrarPermissoesNegadasPorPadrao(): void {
  session.defaultSession.setPermissionRequestHandler((_webContents, permissao, callback, detalhes) => {
    callback(
      permissaoConcedida(permissao, PERMISSOES_NECESSARIAS)
      && detalhes.isMainFrame
      && urlSemFragmento(detalhes.requestingUrl) === urlPropria(),
    );
  });
  session.defaultSession.setPermissionCheckHandler((_webContents, permissao, _origem, detalhes) => (
    permissaoConcedida(permissao, PERMISSOES_NECESSARIAS)
    && detalhes.isMainFrame
    && urlSemFragmento(detalhes.requestingUrl ?? '') === urlPropria()
  ));
}

// Atualização pelo electron-updater nas Releases do GitHub, só no app
// empacotado. Sem certificado de assinatura de código (pago): o
// atualizador confere o sha512 do pacote publicado no latest*.yml da
// Release, servido por HTTPS pelo GitHub; a release também traz
// SHA256SUMS com assinatura cosign keyless verificável
// (docs/DESKTOP.md). Sem Release ou sem rede, a checagem falha sem
// derrubar o app e sem dado do estado na requisição.
function verificarAtualizacoes(): void {
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('error', () => {
    // Sem atualização disponível ou sem rede: nada a fazer nesta abertura.
  });
  void autoUpdater.checkForUpdatesAndNotify().catch(() => {
    // Mesmo tratamento do evento de erro acima.
  });
}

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
  void janela.loadURL(URL_APP);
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

registrarEsquemaApp();

app.whenReady().then(() => {
  instalarProtocoloApp();
  registrarPermissoesNegadasPorPadrao();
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

  ipcMain.handle('estado:carregar', canalProtegido(
    { urlPropria, senderEsperado, esquema: esquemaSemArgumentos, recusa: null },
    () => {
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
    },
  ));

  ipcMain.handle('estado:salvar', canalProtegido(
    {
      urlPropria, senderEsperado,
      esquema: esquemaDeUmArgumento(estadoSchema), recusa: false,
    },
    (_evento, estado) => {
    const conteudo = JSON.stringify(estado);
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
    },
  ));

  ipcMain.handle('app:info', canalProtegido(
    {
      urlPropria, senderEsperado, esquema: esquemaSemArgumentos,
      recusa: null,
    },
    () => {
    return {
      version: app.getVersion(),
      platform: process.platform,
    };
    },
  ));

  criarJanela();
  verificarAtualizacoes();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) criarJanela();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
}
