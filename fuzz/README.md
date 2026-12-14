# Fuzz dedicado (baseline A46)

Property tests (`fast-check`) sobre as entradas não confiáveis do app —
lista colada da escola, preço digitado, JSON importado e célula CSV —
rodando fora da suíte comum, com muito mais execuções.

- `property.test.ts` — propriedades + replay do corpus. Contraexemplo
  reprova o teste (e o job) com o caso mínimo no log.
- `corpus/` — seeds versionadas: lista de escola e preços em formatos
  reais (anonimizados), estado JSON válido/inválido e texto hostil
  (fórmula CSV, HTML, path traversal). Toda seed nova de regressão
  entra aqui.
- Execução: `npm run test:fuzz` (local, 5.000 execuções/propriedade;
  `FUZZ_RUNS` ajusta) e o workflow `.github/workflows/fuzz.yml`
  (push na `main` + agendado semanal + manual, corrida curta com
  20.000 execuções/propriedade).
