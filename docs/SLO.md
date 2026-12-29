# SLO e recuperação — Material Certo

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Encerramento gracioso, registro de 2026-12-28, ESP-10

O processo principal do Electron é processo de longa duração e agora encerra com trava: ao começar o fechamento do aplicativo, novas gravações de estado pelo IPC são recusadas, a gravação síncrona e atômica já em curso termina antes, e nenhuma escrita nova começa depois do sinal de saída. Fechar todas as janelas continua encerrando o aplicativo fora do macOS, como antes.

Números próprios: estado limitado a 64 MB, gravação atômica por arquivo temporário com renomeação e nenhuma fila de escrita, então a drenagem é imediata e não precisa de prazo em segundos. Gatilho de revisão: se a gravação virar assíncrona ou ganhar sincronização, o fechamento passa a esperar a fila esvaziar com prazo declarado aqui.

## Quando chamar uma pessoa (ESP-20, 2026-12-29)

O chamado urgente é a lista que somar no total da família item de uso
coletivo que a lei proíbe cobrar, ou que perder item já digitado ao
fechar e reabrir o aplicativo. Urgência: a compra de material tem
data de volta às aulas, e total errado sai do bolso da família na
papelaria. Ação possível: corrigir a regra do item ou a gravação
local, republicar e orientar a conferência da lista impressa. Impacto
visível: o valor errado aparece no total por filho e na impressão.
Comparação de preço desatualizada, digitada à mão, não chama ninguém:
ela é entrada da família, não cálculo do aplicativo.
