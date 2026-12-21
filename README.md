# Material Certo

**Lista de material escolar 2027 por filho, sem pagar o que a lei proíbe** —
teto de preço por item, reaproveitamento do ano anterior, comparação de
preços entre lojas (entrada manual), total por filho e geral, exportação e
impressão. **100% local, gratuito, em pt-BR.** A única rede do app empacotado é a checagem de atualização nas Releases do GitHub, sem dado do usuário; dado de criança nunca sai da máquina.

▶ **Demonstração no navegador:** https://manoelvictord.github.io/material-certo/
(família fictícia e preços de exemplo rotulados, ficam só no seu navegador)

## Captura de tela

![Captura de tela da interface do projeto](tests/visual/baselines/desktop-1440.png)

## A dor

Todo janeiro a família recebe a lista da escola — uma para cada filho, em
escolas diferentes — e três problemas se repetem:

1. **Item de uso coletivo na lista.** A **Lei nº 12.886, de 26 de novembro
   de 2013**, acrescentou o § 7º ao art. 1º da Lei nº 9.870/1999: é **nula**
   a cláusula que obrigue a família a pagar adicional ou fornecer material
   escolar de uso coletivo dos estudantes ou da instituição — o custo já
   deve estar no cálculo da anuidade/semestralidade. Mesmo assim papel
   higiênico, copos descartáveis e produtos de limpeza continuam aparecendo
   em listas. Fonte do texto da lei (consultada em 13/12/2026):
   https://www.lexml.gov.br/urn/urn:lex:br:federal:lei:2013-11-26;12886
2. **Orçamento estourado sem perceber.** Sem teto por item e sem total por
   filho, a família descobre o tamanho da conta só no caixa da papelaria.
3. **Comprar o que já tem em casa.** Mochila, estojo, tesoura e cadernos do
   ano anterior em bom estado são recomprados por falta de controle — e o
   mesmo item custa preços bem diferentes em lojas diferentes.

## O que o Material Certo faz

- **Vários filhos, várias escolas** — uma lista por filho (nome/apelido,
  escola, série/ano 2027), com orçamento opcional por filho e total geral.
- **Importa a lista da escola** — cole o texto (uma linha por item, ex.:
  `2x caderno pautado`, `cola branca - 2`) ou adicione item a item.
- **Alerta de uso coletivo (Lei 12.886/2013)** — itens que parecem de uso
  coletivo (limpeza, higiene, descartáveis, material do professor/escritório
  da instituição, nos termos usuais dos Procons) são sinalizados para a
  família **riscar/contestar** (saem do total) ou manter por decisão própria.
- **Teto de preço por item** — defina quanto aceita pagar por unidade; se o
  menor preço pesquisado passar do teto, o item é sinalizado.
- **Reaproveitamento** — informe quantos já existem em casa; a quantidade a
  comprar e o total caem na hora, com a economia estimada.
- **Comparação entre lojas** — cadastre o preço do item em cada loja
  (entrada manual da sua pesquisa): total por loja, cobertura, loja completa
  mais barata e a **cesta dividida** (menor preço de cada item) com a
  economia de dividir a compra.
- **Status por item** — a comprar / comprado / riscado-contestado, com
  total comprado e total que falta.
- **Exportação e impressão** — imprimir a lista (layout limpo), CSV para
  Excel, JSON de backup (reimportável) e resumo em texto para colar onde
  quiser.

## Como usar

### Demonstração web (sem instalar nada)

Abra https://manoelvictord.github.io/material-certo/ — já vem com uma
família de exemplo (2 filhos) e itens de uso coletivo sinalizados para você
ver o alerta funcionando. **Os preços da demonstração são exemplos
rotulados** ("Papelaria Exemplo A/B"), nunca preços reais de loja alguma.

### Aplicativo desktop (Electron — Linux, Windows, macOS)

```bash
npm ci
npm run build
npm start          # abre o app desktop
npm run dist       # gera AppImage + .deb (Linux) em release/
```

No desktop, os dados vivem num único arquivo JSON na pasta de dados do
usuário (gravado de forma atômica, permissão 0600), validado por schema a
cada leitura e escrita no processo main. O renderer nunca toca o disco
diretamente e a única rede do app empacotado é a checagem de atualização nas Releases do GitHub, sem dado do usuário.

### Desenvolvimento

```bash
npm ci
npm run dev        # Vite em http://127.0.0.1:5173
npm test           # Vitest (unidade, fuzz e interface)
npm run test:fuzz  # fuzz dedicado A46: corpus + 5.000 execuções/propriedade
npm run lint       # ESLint
npm run typecheck  # TypeScript strict
npm run build      # Electron (tsc) + Vite
```

Requer Node ≥ 24.24.0 (patch de segurança vigente). `scripts/setup-env.sh`
prepara o runtime quando o Node do sistema está abaixo.

## Limites honestos

- **Não é parecer jurídico.** O alerta de uso coletivo é uma heurística de
  termos usuais: ele sinaliza para você conferir, não decide. Item
  pedagógico de uso individual pode ser pedido pela escola; em dúvida sobre
  um item, peça o plano de utilização à escola e procure o Procon da sua
  cidade. Guarde a lista original como prova.
- **Preços são entrada sua.** O app não consulta loja nenhuma (é local e
  offline por desenho); preço desatualizado gera total desatualizado.
- **Sem sincronização.** Não há conta nem nuvem: para levar os dados a outro
  aparelho, exporte o JSON e importe lá. Quem tem acesso à sua conta do
  sistema operacional tem acesso ao arquivo local — proteja o aparelho.
- A lista de termos coletivos cobre os casos clássicos; item novo disfarçado
  pode passar sem sinalização. A leitura da lista continua sendo sua.

## Arquitetura

```
src/lib/        núcleo puro e testável (regras, lei, preços, importação)
src/App.tsx     interface (mesma no desktop e na demo web)
electron/       processo main + preload (IPC validado, sandbox, CSP)
scripts/        console-check (A39) e setup do ambiente
docs/           arquitetura, resposta a incidente, teste adversário
```

Dinheiro é sempre centavos inteiros. Entradas não confiáveis (lista colada,
JSON importado, preço digitado) têm limites de tamanho/quantidade e fuzz
dedicado (`fuzz/` com corpus de seeds, workflow em push + agendado). A demo web tem CSP restritiva com `connect-src 'none'` e o CI
falha se houver qualquer mensagem no console ou requisição externa.

## Segurança

Veja [SECURITY.md](SECURITY.md) e [THREAT-MODEL.md](THREAT-MODEL.md). CI com
lint, testes, build desktop com teste de fumaça do AppImage, `npm audit`,
Gitleaks (com trava de configuração), TruffleHog com verificação, Semgrep,
CodeQL, Trivy, Socket, dependency review, SBOM, zizmor, console silencioso,
ZAP DAST, OSSF Scorecard e monitoramento de uptime. Actions fixadas por SHA
com lockfile de transitivas; Dependabot alerts + security updates; secret
scanning com push protection; private vulnerability reporting; branch
protection; `security.txt` no site publicado.

- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/images/rl4fjferkbs436e4r9e1j0y90/post.jsp — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor. Tipo URL, nunca credencial; a URL nunca é acessada por nós.

## Licença

MIT — veja [LICENSE](LICENSE).


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).
