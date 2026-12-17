# Changelog — Material Certo

## Não lançado

- Fechamento total 17/12/2026 (grupo 8): estados de UI carregando/vazio/erro reais e testados, gate visual no CI (axe critical/serious = 0, console zero, overflow zero, regressão 1440/768/390 com baselines olhadas), correções de contraste/overflow na raiz preservando a identidade, testes antecipatórios (A109), matriz de cobertura (A108) e vereditos de especialistas ESP-01–21 (A110) em docs/ESPECIALISTAS.md.


## [Unreleased]

### Corrigido
- Fuzz dedicado A46 (auditoria 14/12/2026): `fuzz/` com corpus de
  seeds e workflow próprio (push + agendado, corrida curta, falha em
  contraexemplo) rodando os property tests com muito mais execuções;
  workflow registrado no `actions.lock` com os SHAs já usados no CI.
- IPC desktop no padrão forte sender + frame principal + origem
  exata nos três handlers (inclusive `app:info`), com testes de
  regressão (`src/lib/ipcGuard.ts`).

## [1.0.0] — 2026-12-13

### Adicionado
- Lista de material escolar 2027 por filho (vários filhos/escolas), com
  orçamento opcional por filho, total por filho e total geral.
- Alerta de material de uso coletivo com base na Lei nº 12.886, de
  26 de novembro de 2013 (§ 7º do art. 1º da Lei nº 9.870/1999): itens
  sinalizados podem ser riscados/contestados (fora do total) ou mantidos
  por decisão da família.
- Teto de preço unitário por item, com sinalização quando o menor preço
  pesquisado passa do teto.
- Reaproveitamento do ano anterior reduzindo quantidade a comprar, com
  economia estimada.
- Comparação de preços entre lojas (entrada manual): total por loja,
  cobertura, loja completa mais barata e cesta dividida com economia.
- Importação da lista da escola colando texto; exportação CSV/JSON/resumo
  em texto; impressão com layout limpo; reimportação do JSON de backup.
- Aplicativo desktop Electron (100% local, IPC validado, sandbox, CSP) e
  demonstração web no GitHub Pages com a mesma interface, família fictícia
  e preços de exemplo rotulados.
- CI completo: testes (unidade, fuzz, interface), lint, typecheck, build,
  pacote Electron com teste de fumaça, npm audit, Gitleaks com trava A51,
  TruffleHog, Semgrep, CodeQL, Trivy, Socket, dependency review, SBOM,
  zizmor, console silencioso (A39), ZAP, Scorecard, uptime e Pages.
