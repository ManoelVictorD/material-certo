# Política de Segurança — Material Certo

## Como reportar uma vulnerabilidade

Use o **private vulnerability reporting** do GitHub deste repositório:
https://github.com/ManoelVictorD/material-certo/security/advisories/new

Não abra issue pública com detalhes de uma falha ainda não corrigida.
Prazo de primeira resposta: até 72 horas. Correção de falha crítica: meta de
7 dias, com release e nota no CHANGELOG.

O site publicado também expõe `/.well-known/security.txt` (RFC 9116) com o
mesmo canal.

## O que o projeto faz com dados

- **Nenhum dado sai da máquina.** Não há back-end, nuvem, analytics nem
  telemetria. A CSP da demo é `connect-src 'none'` e o CI falha se o app
  tentar qualquer requisição externa.
- Dados tratados: nome/apelido do filho, escola, série, itens da lista e
  preços pesquisados pela família. **Sem CPF, sem foto, sem localização,
  sem biometria.** Use apelido se preferir — o app não precisa do nome real.
- No desktop, o estado fica num arquivo JSON na pasta de dados do usuário
  (permissão 0600, escrita atômica, validado por schema no processo main).
  Na versão web, nada é gravado no navegador (o `localStorage` da origem do GitHub Pages é compartilhado entre sites): estado só em memória, com exportar/importar JSON.
- Quem tem acesso à conta do sistema operacional tem acesso aos dados —
  proteja o aparelho da família como protegeria a lista em papel.

## Versões suportadas

A versão mais recente da branch `main` recebe correções de segurança.
Dependências são monitoradas por Dependabot (alerts + security updates) e o
CI bloqueia vulnerabilidade HIGH/CRITICAL conhecida.
