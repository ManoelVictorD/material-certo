# Arquitetura — Material Certo

```
┌─────────────────────────────┐      ┌──────────────────────────────┐
│ Renderer (React + Vite)     │ IPC  │ Main (Electron)              │
│ lista por filho, teto, lei, │◄────►│ janela sandbox, CSP header,  │
│ reaproveitamento, lojas,    │valid.│ estado JSON atômico 0600,    │
│ exportação/impressão        │ Zod  │ sem rede                     │
└─────────────────────────────┘      └──────────────────────────────┘
        │ mesma interface
        ▼
  Demo web (GitHub Pages): estado no localStorage, família fictícia,
  preços de exemplo rotulados, CSP connect-src 'none'.
```

- `src/lib/core.ts` — núcleo puro: detecção de uso coletivo
  (Lei 12.886/2013), parse/formatação de preço em centavos, quantidades,
  alertas (teto/coletivo/sem preço), resumos, comparação entre lojas,
  importação de lista colada, CSV/texto de exportação.
- `src/lib/validate.ts` — schemas Zod do estado (renderer + main).
- `src/lib/demo.ts` — família fictícia com preços de exemplo rotulados.
- `electron/main.ts` / `preload.ts` — IPC mínimo validado, sandbox,
  contextIsolation, navegação externa restrita.
- Persistência: desktop = arquivo JSON local; web = localStorage.
  Nenhuma requisição de rede em nenhum dos dois.
