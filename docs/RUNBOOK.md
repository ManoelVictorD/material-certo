# Runbook: material-certo

## Serviço
Lista de material escolar 2027 por filho, com teto de preço por item,
reaproveitamento do ano anterior, comparação manual de preços entre lojas,
total por filho e geral, exportação e impressão. Aplicativo desktop
Electron (`electron/`, React em `src/`) com demonstração no navegador em
https://manoelvictord.github.io/material-certo/ usando família fictícia.
100% local: a única rede do app empacotado é a checagem de atualização nas
Releases do GitHub, sem dado do usuário; dado de criança nunca sai da
máquina.

## Subida
1. Na raiz de `material-certo`: `npm ci && npm test && npm run typecheck && npm run lint`
2. Demo: `npm run build:web`; desktop: `npm run build` e `npm run dist`
   (ou `dist:win` / `dist:mac`).
3. `npm run console-check` e `npm run visual-check` antes de publicar.
4. Demo pelo workflow `pages.yml`, instaladores pelo `release.yml`;
   atualização automática via `electron-updater` só contra Release oficial.

## Verificação de saúde
- `uptime.yml` verde e demo abrindo com console silencioso e dados de
  exemplo rotulados como fictícios.
- Fumaça: item acima do teto é sinalizado, reaproveitado sai do total e a
  soma por filho bate com a geral.
- Limiar do SLO (`docs/SLO.md`) para lista de material escolar: orçamento de erro mensal de 1% das
  verificações de uptime de `material-certo`.

## Sintomas e diagnóstico
- Total por filho divergente: reproduzir em `src/lib/core.ts` com
  `npm test`; conferir validação em `src/lib/validate.ts` e a regra de
  reaproveitamento antes de culpar a tela.
- Item proibido pela lei não sinalizado: revisar a regra no núcleo e o
  teste correspondente; orientação legal errada é defeito bloqueante.
- Desktop não abre ou IPC recusa: `npm run dev:electron` e conferência de
  `src/lib/ipcSeguranca.ts` e `src/lib/protocoloApp.ts`; canal fora da
  lista é recusado por desenho.
- Impressão ou exportação quebrada: testar com a família fictícia de
  `src/lib/demo.ts`, nunca com lista real de criança.

## Mitigação
- Regra ou total errado em versão publicada: retirar instalador da
  Release, republicar corrigido com teste de regressão e registrar no
  `CHANGELOG.md`; demo volta para o último build bom pelo `pages.yml`.
- Nunca pedir nome, escola ou lista real de criança para diagnosticar.

## Rollback
Seguir `docs/ROLLBACK.md`: restaurar demo e instalador da última tag boa,
verificar abertura da lista, console e suíte no commit restaurado, registrar causa
no `CHANGELOG.md`. Dado local não é tocado.

## Escalação e contato
Responsável por `material-certo`: Manoel Victor Duarte. Segurança: relato privado conforme
`SECURITY.md`, nunca issue pública com detalhe explorável nem dado de
criança. Uso: issue com template e exemplo fictício.

## Pós-incidente
Causa, impacto, correção e trava nova na mesma passada em `material-certo`; incidente de regra
registra a fonte da regra e o teste que a protege.
