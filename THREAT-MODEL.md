# Threat Model — Material Certo

Aplicativo desktop (Electron) + demonstração web estática, **100% local**:
sem servidor, sem conta, sem rede. Baseline de segurança aplicável: seção
geral + desktop (D1–D5) do documento de baseline do programa.

## Ativos

- Dados da família: nome/apelido dos filhos, escola, série, listas e
  preços pesquisados. É dado pessoal de criança — minimização por desenho
  (sem CPF, foto, localização ou biometria; apelido basta).
- Integridade dos totais: a família decide compra/contestação com base
  neles; erro silencioso de cálculo é dano real (dinheiro e direito).
- A máquina da família: o app não pode virar vetor (XSS via lista colada,
  JSON importado malicioso, CSV com fórmula).

## Ameaças e controles

| Ameaça | Controle |
|---|---|
| Lista colada / JSON importado com payload (XSS, valores absurdos) | React escapa por padrão (sem `dangerouslySetInnerHTML`); schema Zod com limites (filhos, itens, quantidades, centavos); fuzz em `parseListaTexto`, `parsePreco` e `importarJSON` |
| CSV exportado com injeção de fórmula (`=`, `+`, `-`, `@`) | `celulaCSV` prefixa `'` e escapa separadores/aspas; teste dedicado |
| Renderer comprometido tentando ler disco/rede | Electron: `contextIsolation`, `sandbox`, `nodeIntegration: false`, IPC mínimo (carregar/salvar/info) revalidado com Zod no main, CSP por header + meta, `connect-src 'none'`, navegação externa negada (só GitHub do projeto e texto da lei no LexML) |
| Vazamento para nuvem/analytics | Nenhuma requisição de rede no app; CI `console-check` falha se houver requisição externa ou qualquer mensagem no console (A39) |
| Estado local corrompido/adulterado | Validação por schema na leitura (main e renderer); escrita atômica (tmp + rename, 0600); estado inválido cai para a demonstração sem quebrar |
| Preço/total errado por float | Dinheiro sempre em centavos inteiros; parse de preço com fuzz ida-e-volta |
| Alerta jurídico errado (falso positivo/negativo de uso coletivo) | Heurística rotulada como sinalização, decisão da família (riscar ou manter), limites honestos no README, fonte da lei citada com data |
| Cadeia de suprimentos (dependência/Actions) | `npm ci` com lockfile, npm audit, Socket, Trivy, Dependabot, Actions fixadas por SHA + `actions.lock` com transitivas, permissões mínimas, `persist-credentials: false`, timeouts |
| Segredo commitado | Gitleaks histórico completo com trava `[extend] useDefault = true` (A51) validada no CI, TruffleHog `--results=verified,unknown`, secret scanning + push protection, pre-commit Gitleaks |
| Site publicado (Pages) | CSP via meta (sem `frame-ancestors` na meta — A39), frame-buster, `security.txt`, ZAP baseline (falha em HIGH), uptime horário |

## Fora de escopo / aceito com registro

- **Acesso físico/OS à máquina da família**: quem entra na conta do sistema
  lê o JSON local. Mitigação é do aparelho (senha, disco cifrado); o app
  minimiza o dado (apelido basta).
- **Preço pesquisado errado/desatualizado**: entrada manual por desenho;
  o app rotula exemplos e nunca inventa preço real.
- **GitHub Pages não permite headers**: compensado com CSP via meta +
  frame-buster (registrado acima); findings de header do ZAP abaixo de
  HIGH ficam no relatório.

## Canary token (A49)

**Canary token (A49):** a criação do token web foi tentada uma vez em
13/12/2026 pelo método padrão do programa (POST ao gerador do
canarytokens.org), mas a sessão foi interrompida durante a requisição, sem
resposta e sem URL gerada — evidência registrada no log de construção do
lote. Procedimento de um passo para plantar: gerar token do tipo
"Web bug/URL" em canarytokens.org com o e-mail do mantenedor e colar a URL
https resultante neste arquivo e no README. Nunca acessar a URL plantada e nunca usar
canary do tipo credencial.

## Verificação

CI em todo push: lint, typecheck, testes (unidade + fuzz + interface),
build, pacote Electron com teste de fumaça do AppImage, auditorias e
console silencioso. Verificação ao vivo pós-publicação: repositório
público, CI verde no HEAD, Pages 200 com conteúdo real e console com
0 mensagens.
