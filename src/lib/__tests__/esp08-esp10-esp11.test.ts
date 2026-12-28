import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { criarTravaEncerramento, urlExternaPermitida } from '../ipcSeguranca';

// ESP-08 (2026-12-28): os fuses nodeOptions e nodeCliInspect do
// Electron ficam desligados na configuração de empacotamento, e este
// teste relê o package.json a cada execução da suíte. O binário
// empacotado continua conferido pelo scripts/verificar-fuses.mjs.
describe('ESP-08 fuses do Electron desligados', () => {
  const pacote = JSON.parse(
    readFileSync(join(process.cwd(), 'package.json'), 'utf-8'),
  ) as { build: { electronFuses: Record<string, boolean> } };

  it('nodeOptions e nodeCliInspect estão desligados', () => {
    expect(pacote.build.electronFuses.enableNodeOptionsEnvironmentVariable).toBe(false);
    expect(pacote.build.electronFuses.enableNodeCliInspectArguments).toBe(false);
  });

  it('runAsNode desligado e integridade do asar ligada', () => {
    expect(pacote.build.electronFuses.runAsNode).toBe(false);
    expect(pacote.build.electronFuses.enableEmbeddedAsarIntegrityValidation).toBe(true);
    expect(pacote.build.electronFuses.onlyLoadAppFromAsar).toBe(true);
    expect(pacote.build.electronFuses.grantFileProtocolExtraPrivileges).toBe(false);
  });
});

// ESP-11 (2026-12-28, OWASP WSTG-CLNT-04): destino externo estranho
// é recusado; só a lista permitida exata abre no navegador.
describe('ESP-11 abertura externa só pela lista permitida', () => {
  it('repositório do projeto e texto da lei são permitidos', () => {
    expect(urlExternaPermitida('https://github.com/ManoelVictorD/material-certo')).toBe(true);
    expect(
      urlExternaPermitida('https://github.com/ManoelVictorD/material-certo/releases'),
    ).toBe(true);
    expect(
      urlExternaPermitida(
        'https://www.lexml.gov.br/urn/urn:lex:br:federal:lei:2013-11-26;12886',
      ),
    ).toBe(true);
  });

  it('destino estranho, parecido ou com credencial é recusado', () => {
    for (const url of [
      'https://exemplo.com/ManoelVictorD/material-certo',
      'https://github.com.evil.example/ManoelVictorD/material-certo',
      'https://github.com/OutraConta/material-certo',
      'https://github.com/ManoelVictorD/material-certo-malicioso',
      'http://github.com/ManoelVictorD/material-certo',
      'https://usuario:senha@github.com/ManoelVictorD/material-certo',
      'javascript:alert(1)',
      'nao-e-url',
      '',
    ]) {
      expect(urlExternaPermitida(url), url).toBe(false);
    }
  });
});

// ESP-10 (2026-12-28): fechamento iniciado recusa gravação nova.
describe('ESP-10 trava de encerramento do desktop', () => {
  it('grava antes do fechamento e recusa depois, sem voltar atrás', () => {
    const trava = criarTravaEncerramento();
    expect(trava.fechando()).toBe(false);
    expect(trava.podeGravarEstado()).toBe(true);
    trava.iniciarFechamento();
    expect(trava.fechando()).toBe(true);
    expect(trava.podeGravarEstado()).toBe(false);
    trava.iniciarFechamento();
    expect(trava.podeGravarEstado()).toBe(false);
  });
});
