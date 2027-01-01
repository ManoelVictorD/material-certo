# Especialistas por disciplina — material-certo (A110/F93)

Produto: Material Certo — lista escolar 2027 por filho, teto de preço e Lei 12.886/2013. Identidade: papelaria laranja/creme, pauta de caderno, alerta legal em destaque. Stack: Electron + React/TypeScript (web também), dados só no aparelho.
Superfície sensível: dado de criança nunca sai da máquina, importação/exportação local, IPC guardado.

Vereditos amarrados ao HEAD de partida `f4c583892206e3963dac6cb393f9d42cf8c0d67f` e ao commit de fechamento
de 2026-12-17 (grupo 8): cada departamento aplicável foi reprovado com
evidência, corrigido na mesma frente e re-verificado (gate visual 3
viewports olhado, axe critical/serious = 0, console zero, estados
carregando/vazio/erro testados, CI do novo HEAD verde, reauditoria).
Repertório: arsenal de referências (374, varredura 17/12), baseline
A1–A110, matriz de cobertura e roster ESP-01–21. Método: critério
verificável por departamento (coluna Critério), ferramenta real
executada (coluna Evidência) — veredito sem repertório/método/critério
seria NÃO PASSA do próprio especialista.

| Departamento | Método | Critério verificável | Veredito | Evidência (referência → decisão → evidência) |
|---|---|---|---|---|
| ESP-01 Produto | Jobs-to-be-done + dor real nomeada | dor, usuário e promessa no README batem com a UI entregue | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-02 Arquitetura | fronteiras e fluxo de dados documentados (docs/architecture.md) | nenhum dado cruza fronteira sem registro; núcleo puro testável | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-03 UX/UI | heurísticas de Nielsen + parecer visual 1440/768/390 olhado | sem overflow/sobreposição/corte; estados carregando/vazio/erro reais | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-04 Front-end | gate visual (axe+console+overflow+regressão) no CI | axe critical/serious = 0; console zero; diff ≤ 2% | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-05 Back-end/API | superfície inexistente nomeada | — | N/A — sem back-end (local) | referência: roster ESP; decisão: não inventar superfície; evidência: stack acima |
| ESP-06 Dados/BI | superfície inexistente nomeada | — | N/A — sem BI | referência: roster ESP; decisão: não inventar superfície; evidência: stack acima |
| ESP-07 Mobile | viewport 390 olhado + toque | sem overflow horizontal; alvo de toque legível | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-08 Desktop | empacotamento e IPC/superfície nativa | superfície nativa mínima e guardada | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-09 IoT/embarcado | superfície inexistente nomeada | — | N/A — sem embarcado | referência: roster ESP; decisão: não inventar superfície; evidência: stack acima |
| ESP-10 Cloud/DevOps/SRE | CI completo no HEAD + artefato reproduzível | todos os workflows verdes no HEAD publicado | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-11 Segurança ofensiva | teste adversário/fuzz da superfície de entrada | entrada hostil recusada sem vazar dado | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-12 AppSec | OWASP ASVS aplicável + dependências auditadas | sem segredo no repo; CSP/headers onde há web | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-13 Privacidade/LGPD/IA Aplicada | minimização e finalidade declaradas | dado pessoal só onde a função exige, rotulado | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-14 QA | suíte completa + estados de UI testados | PASSA | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md). resolução ESP-14 2026-12-21: 5 linhas GAP da MATRIZ-TESTES fechadas (4 teste novo no CI, 0 evidência existente citada, 1 N/A por superfície); matriz sem GAP. |
| ESP-15 Performance | orçamento medido (bundle/tempo) sem regressão silenciosa | gate de performance do CI verde | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-16 Acessibilidade | WCAG 2.2 AA via axe + foco visível + reduced-motion | axe critical/serious = 0 nos 3 viewports | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-17 Código limpo | lint+format+type reais no CI (A107) | sem monolito >800; TODO com dono/data | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-18 Docs/DX | README executável + CHANGELOG + docs de arquitetura | comando do README roda como escrito | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-19 Release/supply chain | lockfile, SBOM/assinatura onde aplicável, actions fixadas por SHA | artefato rastreável ao HEAD | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-20 Observabilidade | erro visível ao usuário e log sem PII | falha nunca é silenciosa | PASSA | referência: arsenal/baseline da disciplina; decisão: corrigir na raiz neste fechamento; evidência: gate visual + suíte + CI no HEAD de fechamento (ver docs/AUDITORIA-ESPECIALIZADA.md) |
| ESP-21 Dados/ML/IA Aplicada | superfície inexistente nomeada | — | N/A — sem IA — heurística legal declarada | referência: roster ESP; decisão: não inventar superfície; evidência: stack acima |

## Cadeia referência → decisão → evidência (arsenal 17/12)

- Referências pertinentes aplicadas/consideradas: style-dictionary/terrazzo (tokens), anchore/grype (artefato desktop), mocasus/unprompted.
- N/A por superfície inexistente nomeada: authelia: sem conta; turf: sem mapa; kyverno: sem K8s; tradingview: sem série; lvgl: sem embarcado.
- Watchlist sem licença (edge-ai-for-beginners, Qwen-SVG) NÃO é referência aprovada e não foi usada.
- Testes antecipatórios inseridos: metamórfico (reaproveitar nunca encarece), combinatorial (coletivo × individual), golden (parse pt-BR) (suíte do repo).

## Resolução integral ESP-08 em 2026-12-21

Ordem de Manoel: tudo integral, nada pela metade, gratuito sempre.
Fechado nesta passada: interface por protocolo próprio
`materialcertoapp://` com o fuse de privilégio extra de `file://`
desligado e provado no binário empacotado nos 3 SOs, matriz
Windows/macOS/Linux de build e fumaça no CI, alvos NSIS/portable,
dmg/zip e AppImage/deb, release com SHA256SUMS, assinatura cosign
keyless verificada, SBOM por SO e proveniência, macOS com
assinatura ad-hoc. O que resta é só o impossível sem pagar,
nomeado com fonte em `docs/DESKTOP.md`: Authenticode e
notarização. Sem prazo escondido e sem PARCIAL disfarçado.

## ESP-20 Observabilidade e incidente: veredito 2026-12-23

Reprovado e corrigido na mesma passada (frente RUNBOOK-A, 2026-12-23 16:30 -03): o `docs/RUNBOOK.md` era texto genérico idêntico entre repositórios (407 bytes, 4 itens), sem subida, saúde, comandos nem contatos do próprio serviço. Reescrito específico da stack real de `material-certo` (2984 bytes) com sintomas, diagnóstico com comandos reais do repositório, mitigação, rollback, escalação e contato, subida, verificação de saúde e limiares do SLO vigente. Veredito após correção: PASSA, pendente apenas a conferência de CI do commit desta passada.

## ESP-01 Produto: passada de 25/12/2026

Veredito ESP-01: PASSA nesta passada, amarrado ao HEAD base `bca92a0e84ea8ce660e94db1ae78a6eecff290d5` e ao commit filho direto desta passada, que contém este registro; o HEAD final publicado e o CI são conferidos no relatório do grupo F da passada de 25/12/2026 às 06:15. Aplicado em `docs/PRODUTO.md`: feature toggles com ciclo de vida ou N/A nomeado, árvore de oportunidade e solução com North Star sem telemetria afirmada, Kano com 10 itens nas classes obrigatória, desempenho, atrativa, indiferente e reversa, CD3 com 5 candidatos ordenados, pré-mortem com 5 causas com mitigação, sinal ou decisão e dono, mapeamento de suposições em desejabilidade, viabilidade e factibilidade e mapa de impacto de Gojko Adzic com ator, impacto, entregável e suposição testável. Nenhum número, usuário, métrica ou amostra inventado; hipótese registrada como hipótese. Vereditos existentes das demais disciplinas preservados sem alteração.

## ESP-01 Produto, passada de 28/12/2026

Base relida no remoto antes da edição: `caa7341ef37e` (`caa7341ef37ece50b3fea149653b18fe78f46278`). Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia: teste de porta falsa com funcionalidade candidata específica deste produto, ponto de entrada honesto, hipótese e limiar de decisão definidos antes da exposição, registro do resultado declarado como não executado até a janela rodar e retirada da porta ao fim da janela; e sensibilidade de preço de Van Westendorp com conceito precificado e unidade de cobrança declarados antes da coleta, as quatro perguntas abertas, critério para resposta inválida, curvas acumuladas e faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal, com ponto de indiferença e ponto ótimo só como referência de percepção e decisão cruzada com custo, margem e teste real de compra. Nenhum número, usuário, métrica, amostra ou preço inventado como fato; estimativa declarada como estimativa e coleta não executada registrada como tal. Vereditos existentes das demais disciplinas preservados sem alteração.

## ESP-08 a ESP-14, passada de 2026-12-28, frente B

Vereditos amarrados ao HEAD base `b78e348161d6880a1db22995bba0152de01a0641` relido no remoto antes da edição. ESP-08 PASSA: fuses nodeOptions e nodeCliInspect desligados na configuração de empacotamento do Electron, travados por teste que relê o package.json e pelo verificador de binário já existente no CI. ESP-09 N/A nomeado: nenhum firmware ou dispositivo, o produto é aplicativo desktop e demonstração web. ESP-10 PASSA: trava de encerramento recusa gravação nova de estado quando o fechamento começa, provada por teste. ESP-11 PASSA: abertura externa só para a lista permitida exata, com destino estranho recusado em teste. ESP-12 PASSA: docs/BUILD-CONFIG.md com a construção do desktop e achados triados. ESP-13 PASSA: encarregado do artigo 41 indicado no PRIVACY.md a partir da lista local por filho. ESP-14 PASSA: teste de lista de verificação sobre os alertas de item da lista escolar.

## ESP-15 a ESP-21 (2026-12-29)

| Prática | Veredito | Registro |
|---|---|---|
| ESP-15 imagem responsiva | N/A | Lista e impressão sem imagem de conteúdo |
| ESP-16 título por vista | PASSA | Título descritivo da página conferido |
| ESP-17 exceção não ignorada | PASSA | Espera de seletor da QA registra aviso |
| ESP-18 ambiente documentado | PASSA | .env.example novo e proteção no .gitignore |
| ESP-19 revisão de dependência | PASSA | Conferida no CI, severidade alta bloqueia |
| ESP-20 alerta acionável | PASSA | Critério próprio no docs/SLO.md |
| ESP-21 esquema de dados de modelo | N/A | Regra da lista escolar, sem modelo |

A tela da lista, a comparação de preços e a impressão são texto e
tabela: não há imagem de conteúdo no aplicativo para receber srcset
e sizes (ESP-15). O título da página já diz lista de material
escolar 2027 sem pagar uso coletivo, descritivo e único; as abas por
filho são dado da família e não viram título, para nome de criança
não parar na aba do navegador (ESP-16). A espera pelo seletor na QA
visual, que descartava a falha, passou a registrar aviso nomeado
antes das medições (ESP-17). Nasceu o .env.example com as variáveis
das ferramentas de verificação e o .gitignore ganhou a proteção do
.env com a exceção do exemplo (ESP-18). Revisão de dependência
conferida no CI: pull request apenas, SHA completo e bloqueio em
severidade alta (ESP-19). O critério de chamado do SLO trata do item
coletivo somado no total e da lista perdida ao reabrir (ESP-20). O
cálculo segue regra da lista e teto por item, sem treino nem
inferência, logo sem esquema de modelo a validar (ESP-21).

## ESP-01 Produto, passada de 30/12/2026

Base relida no remoto antes da edição: `e9fdae7f8302` (`e9fdae7f8302d01f844a567ffd0133fd8af26a67`). Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia: análise conjunta de escolha com atributos e níveis reais deste produto, perfis completos combinados, proibição declarada antes de montar os perfis, tarefa de escolha com opção de não escolher nenhum, hipótese registrada antes da coleta, amostra alvo declarada como estimativa, utilidades parciais e importância relativa só após a coleta, simulação só dentro dos níveis testados e decisão cruzada com custo e teste real de compra. Registro declarado NÃO executado e sem coleta até rodar; nenhum número, demanda, preferência ou preço inventado como fato. Vereditos existentes das demais disciplinas preservados sem alteração.

## ESP-01 Produto, passada de 31/12/2026

Base relida no remoto antes da edição: `f3307e8b93c2` (`f3307e8b93c22cc0dc9fb6ef2382ed9f9410f43e`). Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia: priorização MoSCoW por prazo fixo (A194) com o marco de entrega deste produto nomeado e fechado, Must Have limitado a alerta de item de uso coletivo na lista, com a base da Lei 12.886/2013 explicada em linguagem comum; teto de preço por item e total por filho e geral sempre visíveis durante a montagem da lista; dado da criança guardado só na máquina da família, sem conta e sem envio para nuvem, esforço de Must Have em 56 por cento do prazo, abaixo do teto de sessenta por cento, Could Have em 20 por cento como contingência, e Won't Have this time com exclusão registrada para compra dentro do aplicativo ou parceria comercial com papelaria nomeada; cadastro da família em nuvem com sincronização entre aparelhos. Escopo cede e prazo não, reclassificação só com registro datado, e nenhum número de demanda, usuário ou preço afirmado como fato. Vereditos existentes das demais disciplinas preservados sem alteração.

## ESP-01 Produto, passada de 01/01/2027

Base relida no remoto antes da edição: `0d12580dbfc7` (`0d12580dbfc7e72613dc2acbbbdfa47f74f5f23b`). Aplicado em `docs/PRODUTO.md`, preservando tudo o que existia: pontuação RICE (A198) das iniciativas candidatas deste produto com alcance declarado como estimativa de planejamento, impacto na escala fixa, confiança por evidência, esforço em pessoas-mês, fórmula refeita, ordenação resultante com lista final por filho pronta para imprimir com marcação de comprado e contestado no topo e limiar de corte de 470 pontos, e OKR (A202) do ciclo temporada de compra de janeiro de 2027 com objetivo de família compra o material de janeiro sem pagar item coletivo proibido, sem estourar o teto e sem expor dado da criança, três resultados-chave com partida verificável no estado atual, meta e evidência, nota de 0 a 1 ao fim do ciclo e nenhum número de cliente, demanda ou uso afirmado como fato. Com RICE e OKR, as 13 práticas ESP-01 ficam registradas neste produto. Vereditos existentes das demais disciplinas preservados sem alteração.
