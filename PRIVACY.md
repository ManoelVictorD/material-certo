# Privacidade — Material Certo

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.

## Encarregado pelo tratamento, artigo 41 da LGPD, registro de 2026-12-28

O fluxo real deste aplicativo é lista de material por filho guardada na própria máquina: nome da criança, escola, série, itens e preços pesquisados ficam no arquivo de estado local do aplicativo desktop ou no armazenamento do navegador na demonstração web. A única rede do aplicativo empacotado é a checagem de atualização nas Releases do GitHub, sem enviar a lista.

Encarregado indicado para este repositório: o mantenedor do projeto, conta ManoelVictorD no GitHub, no papel de canal de comunicação com titulares e com a ANPD para este produto. Canal real já existente: issue pelos templates do repositório, conforme o SUPPORT.md, sem nome de criança, sem escola e sem lista real. Falha de segurança segue o canal privado do SECURITY.md.

Apagar o estado local encerra o tratamento; o encarregado não tem cópia da lista para entregar, corrigir ou excluir.
