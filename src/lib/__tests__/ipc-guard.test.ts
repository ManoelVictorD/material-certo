// Regressão A69 (auditoria 14/12): IPC desktop no padrão forte
// sender + frame principal + origem exata, inclusive `app:info`
// (que antes não conferia nada — a guarda é a mesma nos 3 handlers).
import { describe, expect, it } from 'vitest';
import { isTrustedIpcSender } from '../ipcGuard';

const mainWebContents = { id: 'janela-principal' };
const urlApp = 'file:///home/familia/material-certo/dist/index.html';

function evento(parcial: Record<string, unknown> = {}) {
  return {
    sender: mainWebContents,
    senderFrame: { url: urlApp, parent: null },
    ...parcial,
  };
}

describe('isTrustedIpcSender', () => {
  it('aceita janela principal, frame principal, dist/index.html local', () => {
    expect(isTrustedIpcSender(evento(), mainWebContents)).toBe(true);
    expect(
      isTrustedIpcSender(
        evento({ senderFrame: { url: 'file:///dist/index.html', parent: null } }),
        mainWebContents,
      ),
    ).toBe(true);
  });

  it('recusa outro sender (outra janela/webview)', () => {
    expect(
      isTrustedIpcSender(evento({ sender: { id: 'outra' } }), mainWebContents),
    ).toBe(false);
    expect(isTrustedIpcSender(evento(), null)).toBe(false);
  });

  it('recusa subframe mesmo com a URL certa', () => {
    expect(
      isTrustedIpcSender(
        evento({ senderFrame: { url: urlApp, parent: { url: urlApp } } }),
        mainWebContents,
      ),
    ).toBe(false);
  });

  it('recusa file:// de outro arquivo (prefixo não basta)', () => {
    for (const url of [
      'file:///home/familia/outro.html',
      'file:///home/familia/dist/index.html.bak',
      'file:///home/familia/dist2/index.html',
      'file:///etc/passwd',
    ]) {
      expect(
        isTrustedIpcSender(evento({ senderFrame: { url, parent: null } }), mainWebContents),
        url,
      ).toBe(false);
    }
  });

  it('recusa origem remota, host de rede e userinfo', () => {
    for (const url of [
      'https://exemplo.com/dist/index.html',
      'file://servidor/dist/index.html',
      'file://' + 'usuario:senha@' + '/dist/index.html',
      'data:text/html,<script>1</script>',
      'nao-e-url',
      '',
    ]) {
      expect(
        isTrustedIpcSender(evento({ senderFrame: { url, parent: null } }), mainWebContents),
        url,
      ).toBe(false);
    }
  });

  it('recusa frame ausente', () => {
    expect(isTrustedIpcSender(evento({ senderFrame: null }), mainWebContents)).toBe(false);
    expect(isTrustedIpcSender({ sender: mainWebContents }, mainWebContents)).toBe(false);
  });
});
