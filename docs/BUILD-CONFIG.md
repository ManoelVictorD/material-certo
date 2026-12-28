# Configuração aprovada de construção: Material Certo

Registro de 2026-12-28, prática PW.6 do NIST SSDF, para o aplicativo desktop Electron da lista de material escolar por filho.

## Configuração aprovada

- Node maior ou igual a 24.24.0, Vite para a interface, TypeScript com projeto separado para o processo principal do Electron e dependências travadas no package-lock.json.
- Electron Builder empacota Linux, Windows e macOS a partir da configuração build do package.json, com fuses de segurança declarados e conferidos no binário pelo script verificar-fuses.
- Vitest com cobertura sobre src/lib e src/components e pisos de 97 por cento de instruções e linhas, 92 de ramificações e 98 de funções.
- ESLint sobre o repositório, Stryker em workflow de mutação e fuzz de estado e de lista com configuração própria.
- CI com Gitleaks, Trivy, Semgrep, CodeQL, npm audit, Socket, Zizmor, SBOM, Scorecard e ZAP sobre a demonstração web; Actions fixadas por SHA completo.
- Atualização vem das Releases do GitHub pelo electron-updater; nenhum segredo de assinatura entra no repositório.

## Achados triados nesta passada

- Achado: os fuses nodeOptions e nodeCliInspect já estavam desligados, mas só o binário empacotado era conferido no CI. Correção nesta passada: teste da suíte relê a configuração de empacotamento a cada execução.
- Achado: a abertura de endereço externo vivia inline no processo principal, sem teste direto. Correção nesta passada: regra pura com lista permitida exata e teste de destino estranho recusado.
- Achado: nenhuma dependência do Electron foi trocada; subir a versão exige rever fuses, baseline visual e pacotes dos três sistemas.
