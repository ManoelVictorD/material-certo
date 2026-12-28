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
