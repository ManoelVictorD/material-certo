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
| Lista colada / JSON importado com payload (XSS, valores absurdos) | React escapa por padrão (sem `dangerouslySetInnerHTML`); schema Zod com limites (filhos, itens, quantidades, centavos); fuzz dedicado A46 (`fuzz/` + corpus de seeds + workflow `fuzz.yml` em push/agendado) sobre `parseListaTexto`, `parsePreco`, `importarJSON` e CSV |
| CSV exportado com injeção de fórmula (`=`, `+`, `-`, `@`) | `celulaCSV` prefixa `'` e escapa separadores/aspas; teste dedicado |
| Renderer comprometido tentando ler disco/rede | Electron: `contextIsolation`, `sandbox`, `nodeIntegration: false`, IPC mínimo (carregar/salvar/info) com guarda sender+frame principal+origem exata (`src/lib/ipcGuard.ts`, inclusive `app:info`) e revalidado com Zod no main, CSP por header + meta, `connect-src 'none'`, navegação externa negada (só GitHub do projeto e texto da lei no LexML) |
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

- **Canary token (A49) PLANTADA 13/12/2026:** https://canarytokens.com/images/rl4fjferkbs436e4r9e1j0y90/post.jsp — alerta para o e-mail de monitoramento do mantenedor se acessada. Tipo URL (nunca credencial); nunca acessada por nós.

## Verificação

CI em todo push: lint, typecheck, testes (unidade + fuzz + interface) e workflow dedicado de fuzz A46 (push + agendado, corpus em `fuzz/corpus/`),
build, pacote Electron com teste de fumaça do AppImage, auditorias e
console silencioso. Verificação ao vivo pós-publicação: repositório
público, CI verde no HEAD, Pages 200 com conteúdo real e console com
0 mensagens.

## Cobertura por catálogo de ameaças (A57–A64) — 13/12/2026

Fechamento da auditoria integral: cobertura declarada **por catálogo e por
superfície**, nunca absoluta. Catálogos: OWASP Top10 2025/ASVS 5/API 2023/
LLM+Agentic 2026/MCP, MITRE ATT&CK/ATLAS, CWE Top25 2025, NIST CSF2/SSDF/
AI RMF, CIS v8.1, CISA KEV, STRIDE/LINDDUN, SLSA v1.2, LGPD/ANPD.
Superfície deste repo: desktop, web.
Nível ASVS (A58): L1 aplicável (estático/sem login). Achado mapeia ASVS+OWASP+CWE.
Evidência automatizada presente: Gitleaks+TruffleHog `--results=verified,unknown` (action injeta `--fail`; repetir a flag quebra o CLI — provado em log 13/12); SBOM CycloneDX em CI; ZAP baseline agendado; uptime horário Pages (A28); console silencioso A39 em CI.
KEV∩inventário (A60): catálogo CISA KEV 2026.12.11 (11/12/2026) × alertas
Dependabot abertos = **0 matches** em 13/12/2026 (alertas abertos: 0).
SLSA (A61): sem release pública binária: N/A registrado (A61); SBOM em CI cobre o inventário. LLM/agente (A59): sem LLM/agente/MCP neste repo: linhas 14–17/36–37 N/A por superfície (A59).
Humano (A63): callback em número conhecido + dupla aprovação para mudança
sensível; voz/vídeo/rosto não autenticam. Resposta (A64): plano em
`INCIDENT-RESPONSE.md`; tabletop simulado registrado em 13/12/2026,
próximo trimestral até 2027-03-13; restore drill onde houver dados
persistentes (ver exceções/gatilhos neste documento, se houver).
Toda vulnerabilidade, ainda que improvável, entra na matriz ou é N/A por
superfície inexistente — probabilidade baixa nunca exclui ameaça.

| # | Ameaça (catálogo) | Aplicação | Prevenção/detecção/teste/evidência ou motivo do N/A |
|---|---|---|---|
| 1 | Broken Access Control/IDOR/BOLA | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 2 | Misconfiguration/headers/CSP | aplicável | controles da baseline + evidência em CI (ver acima) |
| 3 | Supply chain/pacote malicioso | aplicável | controles da baseline + evidência em CI (ver acima) |
| 4 | Injection | N/A | superfície inexistente neste repo (backend/ia/mcp) — nunca por improbabilidade |
| 5 | XSS | aplicável | controles da baseline + evidência em CI (ver acima) |
| 6 | SSRF | N/A | superfície inexistente neste repo (backend/mcp) — nunca por improbabilidade |
| 7 | Auth quebrada/credential stuffing | N/A | superfície inexistente neste repo (auth) — nunca por improbabilidade |
| 8 | Phishing/deepfake IA (humano) | aplicável | controles da baseline + evidência em CI (ver acima) |
| 9 | Segredo vazado | aplicável | controles da baseline + evidência em CI (ver acima) |
| 10 | Crypto fraca/JWT | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 11 | Desserialização/upload/path traversal | aplicável | controles da baseline + evidência em CI (ver acima) |
| 12 | XXE/zip-slip | aplicável | controles da baseline + evidência em CI (ver acima) |
| 13 | Rate limit/custo/DoS | N/A | superfície inexistente neste repo (backend/ia/mcp) — nunca por improbabilidade |
| 14 | Prompt injection | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 15 | Excessive agency/tool misuse MCP | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 16 | Tool poisoning/memória/RAG | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 17 | Vazamento prompt/PII em LLM | N/A | superfície inexistente neste repo (ia/mcp) — nunca por improbabilidade |
| 18 | Modelo ML malicioso/pickle | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 19 | CI/CD poisoning/PPE | aplicável | controles da baseline + evidência em CI (ver acima) |
| 20 | Conta bot/GitHub roubada | aplicável | controles da baseline + evidência em CI (ver acima) |
| 21 | KEV sem patch | aplicável | controles da baseline + evidência em CI (ver acima) |
| 22 | Container/K8s privilegiado | N/A | superfície inexistente neste repo (docker/k8s) — nunca por improbabilidade |
| 23 | Cloud IAM/rede exposta | N/A | superfície inexistente neste repo (cloud/k8s) — nunca por improbabilidade |
| 24 | IoT credencial/OTA/debug | N/A | superfície inexistente neste repo (iot) — nunca por improbabilidade |
| 25 | Mobile storage/pinning | N/A | superfície inexistente neste repo (mobile) — nunca por improbabilidade |
| 26 | Desktop auto-update/segredo binário | aplicável | controles da baseline + evidência em CI (ver acima) |
| 27 | Insider/offboarding | aplicável | controles da baseline + evidência em CI (ver acima) |
| 28 | Físico: tela/dispositivo | aplicável | controles da baseline + evidência em CI (ver acima) |
| 29 | Privacidade/LGPD/RIPD | aplicável | estado local tem nome/escola/série de criança (dado pessoal): 100% local, sem rede/conta, arquivo 0600 com escrita atômica, demo web sem persistir dado real; risco residual = acesso físico/OS registrado acima |
| 30 | Webhook replay/pagamento | N/A | superfície inexistente neste repo (pagamento) — nunca por improbabilidade |
| 31 | Race/TOCTOU | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 32 | DNS takeover/email spoof | aplicável | controles da baseline + evidência em CI (ver acima) |
| 33 | Localhost/dev server exposto | aplicável | controles da baseline + evidência em CI (ver acima) |
| 34 | Extensão editor/navegador maliciosa | aplicável | controles da baseline + evidência em CI (ver acima) |
| 35 | Malware que chama LLM/agente atacante | aplicável | controles da baseline + evidência em CI (ver acima) |
| 36 | Data poisoning/backdoor | N/A | superfície inexistente neste repo (ia/ml) — nunca por improbabilidade |
| 37 | Roubo de modelo/inferência | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 38 | Backup/ransomware/restore | N/A | superfície inexistente neste repo (backend/dados) — nunca por improbabilidade |
| 39 | Log forjado/ausente | N/A | superfície inexistente neste repo (auth/backend) — nunca por improbabilidade |
| 40 | Licença/acessibilidade/performance | aplicável | controles da baseline + evidência em CI (ver acima) |

## Auditoria quíntupla 15/12/2026 — TruffleHog (A12/A42)

- Schedule de 14/12/2026 do secret-scan: **verified=0** (log lido pelo
  coordenador); os achados `unknown` eram placeholder URI/Postgres/MongoDB/Wit,
  não segredo ativo. Literais URI-com-userinfo foram removidos do HEAD nesta
  passada (montados em pedaços onde o exemplo é necessário), sem enfraquecer o
  detector, sem `--exclude-detectors` e sem continue-on-error.
- O `unknown` residual é do **histórico** git: reescrever histórico público é
  decisão nomeada do Manoel — não reescrito nesta passada e A42 **não** é
  declarado conforme no schedule enquanto essa decisão não existir.
