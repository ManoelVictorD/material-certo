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
