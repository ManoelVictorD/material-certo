# Produto — Material Certo

Lista de material escolar 2027 por filho, com teto de preço por item, alerta de material de uso coletivo (Lei 12.886/2013), reaproveitamento e comparação de preços entre lojas — 100% local, grátis, em pt-BR.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## ESP-01 Produto: práticas de 19 a 25/12/2026 (passada de 25/12/2026)

Registro de produto sem número inventado: hipótese aparece como hipótese, sem amostra, usuário ou métrica afirmada. Medição é local quando existir, sem telemetria de terceiros.

### Feature toggles com ciclo de vida

Fonte: Hodgson e Fowler, Feature Toggles. Todo toggle admitido tem tipo, dono, prazo ou condição de remoção e teste nos dois estados; experimento só liga com hipótese e métrica de guarda registradas antes.

| Toggle | Tipo | Dono | Remoção | Teste nos dois estados |
|---|---|---|---|---|
| checagem de atualização nas Releases do GitHub | ops | mantenedor | sem remoção, única rede declarada sem dado do usuário | ligada checa versão e desligada não chama rede |
| família fictícia da demonstração web | release | mantenedor | remover se a demonstração passar a usar só lista vazia | exemplo rotulado e lista própria separada, teste nos dois estados |

### Árvore de oportunidade e solução (OST)

North Star (definição registrada, sem telemetria afirmada): listas escolares por filho fechadas sem pagar item proibido, com teto por item e reaproveitamento contados, tudo no aparelho. Definição registrada sem telemetria coletada hoje; medição local, sem inventar dado.

Oportunidades a partir da dor real:
- escola pede material de uso coletivo que a lei proíbe cobrar da família
- preço por loja varia e o total estoura sem teto por item
- material do ano anterior é comprado de novo por esquecimento
- dado de criança em nuvem de lista escolar é exposição sem necessidade

Soluções comparadas:

| Solução | Decisão | Motivo |
|---|---|---|
| lista por filho local, alerta da Lei 12.886/2013, teto, reaproveitamento e comparação manual entre lojas | adotada | ataca proibido, preço e reaproveitamento sem nuvem |
| consulta automática de preço em loja | descartada por enquanto | preço é entrada da família, sem raspagem prometida |
| conta com sincronização em nuvem | descartada | dado de criança não precisa sair da máquina |
| parecer jurídico sobre cada item | descartada | alerta é heurística declarada, não parecer |

Hipótese e teste de suposição com limiar antes de construir: alerta de uso coletivo junto ao item faz a família contestar antes de comprar. Teste: lista de exemplo com item coletivo plantado; limiar hipotético de apontar o item e a lei sem ajuda. Sem amostra coletada.

### Kano (hipótese, sem amostra)

Classificação hipotética nas classes obrigatória, desempenho, atrativa, indiferente e reversa, sem questionário aplicado e sem coeficiente inventado. Regra de decisão: obrigatória incompleta reprova lançamento; indiferente e reversa só permanecem ou são recusadas com a justificativa registrada.

| Funcionalidade | Classe Kano | Justificativa |
|---|---|---|
| dado de criança nunca sai da máquina | obrigatória | privacidade da criança é a promessa |
| alerta de uso coletivo com a Lei 12.886/2013 nomeada | obrigatória | sem lei citada o alerta vira opinião |
| teto de preço por item com aviso ao passar | desempenho | teto mais fino controla melhor o total |
| comparação de preço entre lojas com entrada manual | desempenho | mais lojas comparadas, menor total |
| reaproveitamento do ano anterior abatendo a quantidade | atrativa | economia que a família esquece de contar |
| importação da lista colando o texto da escola | atrativa | digitar item a item é o atrito que mata o uso |
| exportação CSV e impressão limpa | indiferente | levar à loja ajuda pouco no fechamento; mantida por custo baixo |
| cor da papelaria por filho | indiferente | não decide compra; justificativa registrada |
| compra dentro do app com comissão | reversa | conflito com o teto da família; recusada |
| ranking de escola por lista mais cara | reversa | expõe escola sem prova; recusado |

### CD3: custo de atraso dividido pela duração

Custo de atraso por semana em ordem de grandeza declarada como estimativa de produto, unidade relativa de 1 a 10, sem dado financeiro medido. Duração até resultado utilizável em semanas. Fila ordenada da maior para a menor razão; dependência obrigatória e item de data fixa não são substituídos pela razão.

| Item candidato | Custo de atraso por semana (estimativa) | Duração até utilizável (semanas) | CD3 |
|---|---:|---:|---:|
| termos coletivos novos com fonte e teste por termo | 9 | 1 | 9,00 |
| resumo por filho do que falta comprar com teto restante | 8 | 1 | 8,00 |
| impressão de lista de loja na ordem dos corredores declarada pela família | 5 | 2 | 2,50 |
| histórico de preço do item entre anos no aparelho | 6 | 3 | 2,00 |
| importação de lista em foto com conferência manual obrigatória | 7 | 4 | 1,75 |

### Pré-mortem

Premissa: daqui a um ano o produto fracassou de forma espetacular e pública. Causas plausíveis específicas, cada uma convertida em mitigação, sinal de alerta precoce ou decisão registrada, com dono:

- Causa: item coletivo disfarçado passa sem alerta e a família paga. Resposta: mitigação: lista de termos com fonte e limite honesto declarado; dono: mantenedor.
- Causa: alerta é lido como parecer jurídico e a família briga errada. Resposta: mitigação: heurística declarada e lei nomeada; dono: mantenedor.
- Causa: preço manual velho decide a loja errada. Resposta: sinal precoce: data do preço junto ao valor; decisão: preço sem data perde destaque; dono: mantenedor.
- Causa: reaproveitamento conta item quebrado como bom. Resposta: mitigação: quantidade reaproveitável é declaração da família; dono: mantenedor.
- Causa: exportação leva nome de criança para arquivo compartilhado. Resposta: mitigação: aviso antes de exportar e apelido como padrão; dono: mantenedor.

### Mapeamento de suposições

Cada crença classificada em desejabilidade, viabilidade ou factibilidade e posicionada por importância e evidência observável. O quadrante importante e sem evidência é testado primeiro; opinião sem observação conta como ausência de evidência.

| Suposição | Tipo | Importância | Evidência | Teste do quadrante importante sem evidência | Decisão registrada |
|---|---|---|---|---|---|
| família quer contestar item proibido antes de comprar | desejabilidade | alta | baixa | lista com item coletivo plantado e leitura do alerta | perseverar se item e lei forem apontados |
| heurística de termos cobre os casos clássicos | viabilidade | alta | média | suíte de termos clássicos e disfarces conhecidos | termo novo entra com fonte e teste |
| colar a lista da escola basta para começar | factibilidade | média | média | lista colada de exemplo virando itens | pivotar importação se quebrar linha |
| teto por item muda a decisão de loja | desejabilidade | média | baixa | dois preços plantados, um acima do teto | perseverar se o aviso for notado |
| tudo local não atrapalha levar a lista à loja | viabilidade | média | baixa | impressão e CSV gerados do exemplo | manter local se a lista viajar em papel |
| manutenção da lista de termos cabe em passada curta | factibilidade | média | média | adicionar termo com fonte e teste | perseverar se o ciclo for curto |

### Mapa de impacto

Objetivo mensurável no centro, atores que podem ajudar ou bloquear, impacto como mudança de comportamento observável, entregável ligado a impacto nomeado e suposição testável, sem entrega órfã. Fonte: Gojko Adzic, Impact Mapping. Replanejamento registrado quando o impacto for atingido ou a entrega não mover o comportamento.

Objetivo: listas escolares por filho fechadas sem pagar item proibido, com teto por item e reaproveitamento contados, tudo no aparelho.

| Ator | Impacto (comportamento observável) | Entregável | Suposição testável |
|---|---|---|---|
| família | contesta item coletivo antes de pagar | alerta com Lei 12.886/2013 junto ao item | alerta nomeado muda a conversa com a escola |
| criança | não tem dado exposto em nuvem de lista | armazenamento só no aparelho | local basta para fechar a lista |
| mantenedor | adiciona termo coletivo só com fonte e teste | lista de termos versionada | fonte e teste evitam alerta inventado |
| loja | recebe família com teto e comparação prontos | comparação manual entre lojas | teto visível acelera a escolha |

## Teste de porta falsa e sensibilidade de preço, 28/12/2026

### Teste de porta falsa

Funcionalidade candidata, ainda sem demanda provada: leitura da lista da escola por foto, com os itens reconhecidos e conferidos um a um antes de salvar. Ponto de entrada real, no lugar onde a necessidade aparece: tela de nova lista da demonstração no navegador, onde a família digita item por item, sugerindo disponibilidade sem afirmar que já existe. Hipótese declarada antes de qualquer exposição: quem recebe a lista impressa quer evitar digitar dezenas de itens por filho. Limiar de decisão definido antes da exposição: construir só se, numa janela de 21 dias, os pedidos de aviso forem pelo menos 40 e superarem metade dos cliques registrados, com expostos, cliques e pedidos de aviso contados na janela e anotados nesta seção antes de decidir. O clique leva a aviso honesto de que ainda não existe, com pedido de aviso opcional, sem cobrar por algo inexistente e sem coletar dado além do pedido. Registro do resultado: não executado até 28/12/2026, nenhum número de expostos, cliques ou pedidos é afirmado; quando a janela rodar, hipótese, limiar, contagens e decisão tomada entram nesta seção. Retirada: a porta sai do lugar de exposição ao fim da janela, construída ou não a funcionalidade, e não fica no ar como promessa.

### Sensibilidade de preço de Van Westendorp

Decisão de preço ainda sem faixa provada. Conceito precificado, declarado antes da coleta: versão para papelarias e escolas, com a lista oficial publicada e o teto por item já preenchido para as famílias. Unidade de cobrança: reais por mês, por loja ou escola que publica a lista. Perfil de quem responde: dono de papelaria e coordenação escolar que atendem as famílias em janeiro. Tamanho da amostra planejado: estimativa de planejamento: 30 respostas válidas antes de ler qualquer faixa. As quatro perguntas abertas, nesta ordem de leitura: a que preço seria barato demais, a ponto de duvidar da qualidade; a que preço seria barato; a que preço seria caro; a que preço seria caro demais para considerar. Resposta fora da ordem crescente entre as quatro é contada como inválida, registrada com o motivo e fora das curvas, pelo critério declarado aqui antes da coleta. Com as respostas válidas, as curvas acumuladas das quatro respostas definem a faixa aceitável entre o ponto de barateza marginal e o ponto de encarecimento marginal; o ponto de indiferença e o ponto ótimo entram só como referência de percepção, nunca como demanda provada. A decisão final cruza a faixa com custo, margem e teste real de compra antes de qualquer preço publicado. Registro: coleta não executada até 28/12/2026; conceito, unidade, perfil e amostra planejada ficam registrados aqui, e respostas inválidas, curvas, os quatro pontos e a decisão tomada entram nesta seção quando a coleta rodar. Nenhum preço, demanda ou resultado é afirmado sem essa prova.

## Análise conjunta de escolha, 30/12/2026
Decisão que esta análise sustenta: montar a versão para papelarias e escolas que publicam a lista oficial sem supor se a família valoriza mais o teto preenchido, a leitura por foto ou o reaproveitamento. Em vez de perguntar atributo por atributo, a pessoa escolhe entre perfis completos combinados, e a troca que ela aceita em cada escolha é o que revela o peso de cada atributo.
Quem escolhe: dono de papelaria e coordenação escolar que atendem as famílias em janeiro, ouvidos junto de famílias com lista por filho. Só entra na amostra quem vive a situação descrita, e a triagem é registrada junto das respostas.
Atributos e níveis, todos tirados do produto real e das candidatas já registradas neste documento:
- lista oficial publicada: lista da escola publicada com teto de preço por item já preenchido; ou lista publicada sem teto, família confere item a item; ou nenhuma lista publicada, família digita tudo.
- entrada dos itens: leitura da lista por foto com conferência um a um antes de salvar; ou digitação item por item; ou importação da lista do ano anterior ajustada.
- reaproveitamento do ano anterior: marcação do que já tem em casa abatendo do total por filho; ou só lista nova sem memória; ou reaproveitamento só no total geral.
- comparação de preços entre lojas: preço por loja lançado e total comparado por filho e geral; ou só o total da compra; ou comparação só dos itens mais caros.
- preço por loja ou escola que publica a lista: menor, intermediário ou maior dentro da faixa que a coleta de sensibilidade de preço vier a indicar, sem valor fechado antes dela.
Proibição declarada antes de montar os perfis: nenhum perfil envia dado de criança para nuvem nem exige conta da família para montar a lista, porque o aplicativo é local por princípio e a lista por filho não sai da máquina. Combinação proibida não entra em perfil nenhum, nem para testar limite.
Tarefa de escolha: em cada tarefa, dois ou três perfis completos lado a lado, mais a opção de não escolher nenhum, e a pessoa marca um. estimativa de planejamento: 10 tarefas por pessoa, com a ordem dos perfis variando entre pessoas para não premiar a primeira posição. Perfil repetido de conferência entra no meio sem aviso, e resposta incoerente com ela é marcada antes da leitura.
Hipótese declarada antes da coleta: a lista oficial com teto preenchido pesa mais que a leitura por foto, e o reaproveitamento decide entre papelarias que publicam a mesma lista. Hipótese é aposta registrada, não resultado.
Amostra alvo: estimativa de planejamento: 30 pessoas válidas do perfil acima, antes de ler qualquer utilidade. É estimativa de planejamento declarada como estimativa, não contagem de gente já ouvida.
Leitura, só depois da coleta: utilidades parciais por nível de cada atributo e importância relativa de cada atributo calculadas das escolhas, com a incerteza declarada ao lado. Simulação de perfil novo só dentro dos níveis testados, nunca extrapolando nível que ninguém escolheu. A decisão final cruza utilidade e importância com custo de construir e manter cada nível e com teste real de compra, porque escolha declarada em tarefa não é compra.
Registro: análise NÃO executada até 30/12/2026, sem coleta, sem respondente e sem utilidade calculada. Nenhum número de demanda, preferência ou preço é afirmado aqui. Quando a coleta rodar, amostra real, tarefas aplicadas, utilidades parciais, importância relativa, simulações dentro dos níveis testados e a decisão tomada entram nesta seção, e a hipótese acima é conferida contra o resultado.

## Priorização MoSCoW por prazo fixo, 31/12/2026

Prazo fechado nomeado: a versão da lista de material escolar pronta para a família usar na compra de janeiro, com lista por filho e total conferido, fechada em quatro semanas contadas da abertura do ciclo de entrega. A data desse marco não se move quando o trabalho aperta; quem cede é o escopo, rebaixando ou cortando requisito pelas categorias abaixo. Nenhuma data de cliente, demanda, usuário, métrica ou preço é afirmada aqui como fato: o marco é a entrega do próprio produto, e a classificação vale para esse prazo.

Repartição do esforço do prazo: Must Have com 56 por cento, abaixo do teto de sessenta por cento; Should Have com 24 por cento; Could Have com 20 por cento, em torno de vinte por cento como contingência que absorve atraso sem tocar no núcleo. Must Have só entra quando, sem o item, a entrega perde o sentido ou fica ilegal, insegura ou inviável.

### Must Have, sem o qual a entrega não sai neste prazo

- alerta de item de uso coletivo na lista, com a base da Lei 12.886/2013 explicada em linguagem comum: sem esse alerta a família continua pagando o que a lei proíbe cobrar, e o produto perde a razão de existir.
- teto de preço por item e total por filho e geral sempre visíveis durante a montagem da lista: sem teto e sem total o orçamento estoura no caixa da papelaria, que é a segunda dor registrada.
- dado da criança guardado só na máquina da família, sem conta e sem envio para nuvem: lista por filho com nome e escola é dado sensível de menor; sair da máquina tornaria a entrega inaceitável.

### Should Have, importante e cortável se o prazo apertar

- marcação de reaproveitamento do ano anterior abatendo do total por filho: evita recomprar mochila e estojo em bom estado, mas a lista com teto já entrega a compra controlada.
- comparação de preços entre lojas com entrada manual e total comparado: ajuda a escolher onde comprar, sem bloquear a montagem correta da lista.

### Could Have, contingência em torno de vinte por cento do esforço

- importação da lista da escola colando o texto, uma linha por item, com conferência antes de salvar: poupa digitação em lista longa e entra na folga de contingência se o prazo permitir.
- exportação e impressão da lista final por filho: facilita levar à papelaria, embora a tela já sustente a compra.

### Won't Have this time, exclusão registrada para este prazo

- compra dentro do aplicativo ou parceria comercial com papelaria nomeada: exclusão registrada para este prazo: nenhuma parceria existe, e vender material dentro da ferramenta que fiscaliza a lista criaria conflito de interesse.
- cadastro da família em nuvem com sincronização entre aparelhos: exclusão registrada para este prazo: sincronizar dado de criança contradiz o princípio local do produto e exige cuidado jurídico fora do ciclo.

Chegando janeiro com item desejável atrasado, ele sai da entrega e a família recebe o núcleo no prazo, porque a data da compra não espera o escopo. Qualquer troca de categoria fica registrada e datada aqui, e exclusão registrada não volta por conversa solta.

## Pontuação RICE e OKR, 01/01/2027

### Pontuação RICE das iniciativas candidatas (A198)

Janeiro não espera: a família recebe a lista, compara papelaria e decide o que contesta. As candidatas foram pontuadas para essa temporada curta de compra, em que economizar sem pagar item coletivo proibido vale mais que qualquer enfeite.

Período nomeado: temporada de compra de janeiro. Alcance em famílias estimadas no cenário de planejamento da temporada: número declarado como estimativa de planejamento para comparar candidatas, nunca métrica de usuário, demanda ou receita afirmada como fato, porque não há medição de uso registrada neste documento. Impacto por pessoa na escala fixa de 3 maciço, 2 alto, 1 médio, 0,5 baixo e 0,25 mínimo. Confiança em 100, 80 ou 50 por cento conforme a evidência da estimativa. Esforço total de produto, design e engenharia em pessoas-mês, com mínimo de meio mês. Fórmula refeita em cada linha: pontuação igual a alcance vezes impacto vezes confiança, dividido pelo esforço.

| Iniciativa candidata | Alcance estimado | Impacto | Confiança | Esforço em pessoas-mês | Pontuação RICE |
|---|---|---|---|---|---|
| lista final por filho pronta para imprimir com marcação de comprado e contestado | 900 | 1 | 80 por cento | 0,5 | 1440 |
| alerta de uso coletivo com termos novos revisáveis pela família antes de contestar | 850 | 2 | 80 por cento | 1 | 1360 |
| inventário de reaproveitamento guardado para a lista do ano seguinte | 600 | 1 | 80 por cento | 1 | 480 |
| cesta mais barata dividida entre lojas, com total por loja e economia da divisão | 800 | 2 | 50 por cento | 2 | 400 |
| importação da lista colada com conferência item a item antes de salvar | 700 | 1 | 80 por cento | 1,5 | 373,3 |

Motivo de cada estimativa, na mesma ordem da tabela:

- lista final por filho pronta para imprimir com marcação de comprado e contestado: papel na mão dentro da papelaria evita recomprar e esquecer item.
- alerta de uso coletivo com termos novos revisáveis pela família antes de contestar: item coletivo disfarçado com nome novo é onde a cobrança proibida se esconde.
- inventário de reaproveitamento guardado para a lista do ano seguinte: mochila e estojo em bom estado não voltam para a conta sem necessidade.
- cesta mais barata dividida entre lojas, com total por loja e economia da divisão: comparar loja inteira perde para comprar cada item onde ele é mais barato.
- importação da lista colada com conferência item a item antes de salvar: lista longa digitada à mão é onde nasce erro de quantidade e de preço.

Ordenação resultante: 1º lista final por filho pronta para imprimir com marcação de comprado e contestado (1440); 2º alerta de uso coletivo com termos novos revisáveis pela família antes de contestar (1360); 3º inventário de reaproveitamento guardado para a lista do ano seguinte (480); 4º cesta mais barata dividida entre lojas, com total por loja e economia da divisão (400); 5º importação da lista colada com conferência item a item antes de salvar (373,3). Limiar de corte deste ciclo: pontuação de 470 ou mais entra no próximo ciclo, o que seleciona 3 de 5 candidatas; abaixo do limiar, a iniciativa fica na fila e só sobe com estimativa nova registrada. A ordem não é regra rígida diante de dependência obrigatória ou item indispensável: item fora da ordem exige motivo escrito e datado nesta seção, e a tabela é reavaliada quando qualquer estimativa mudar.

### OKR do ciclo (A202)

O ciclo é a temporada de janeiro, e o rumo é a família sair da papelaria sem pagar o que a lei proíbe e sem estourar o teto que ela mesma definiu. Dado de criança fora da máquina reprova tudo, mesmo com economia no caixa.

Ciclo declarado: temporada de compra de janeiro de 2027. Objetivo qualitativo: família compra o material de janeiro sem pagar item coletivo proibido, sem estourar o teto e sem expor dado da criança.

Resultados-chave mensuráveis, cada um com valor de partida verificável no estado atual do produto, meta do ciclo e evidência fácil de conferir. Nenhum cliente, demanda ou métrica de uso é inventado como fato: partida é o que o repositório mostra hoje, e meta é compromisso de produto, não promessa a terceiro.

- Resultado-chave 1: cenários de família com total por filho e total geral conferidos ao centavo. Partida: lista por filho para vários filhos e várias escolas já existe. Meta: 3 cenários conferidos, com 1, 2 e 3 filhos, sem divergência de centavo. Evidência: cenários versionados com totais esperados executados em teste.
- Resultado-chave 2: termos de uso coletivo classificados com falso positivo registrado e revisável. Partida: heurística cobre os casos clássicos, sem contagem publicada de termos. Meta: 40 termos classificados no conjunto de teste, com os falsos positivos nomeados. Evidência: conjunto de termos versionado e resultado da classificação.
- Resultado-chave 3: envios de dado da criança para fora da máquina durante o uso completo. Partida: produto local, com única rede declarada na checagem de atualização sem dado do usuário. Meta: 0 envios de dado da criança em auditoria de rede da versão entregue. Evidência: registro da auditoria de rede amarrado à versão publicada.

Conferência ao longo do ciclo registrada e datada nesta seção, sem transformar a lista em lista de tarefas: resultado-chave descreve resultado, não atividade. Ao fim do ciclo, nota de 0 a 1 por resultado a partir da evidência, com média em torno de 0,6 a 0,7 tratada como sinal de ambição saudável e nota cheia repetida tratada como meta pouco ambiciosa para o ciclo seguinte. A nota nunca avalia pessoa.
