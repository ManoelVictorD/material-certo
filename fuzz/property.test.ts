// Fuzz dedicado (baseline A46, auditoria 14/12): property tests com
// muitas mais execuções que a suíte comum + replay do corpus de seeds
// em fuzz/corpus/. Roda no workflow .github/workflows/fuzz.yml (push +
// agendado, corrida curta); contraexemplo = job vermelho.
//
// Local: npm run test:fuzz   (FUZZ_RUNS ajusta as execuções por propriedade)
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  celulaCSV,
  detectarColetivo,
  formatarBRL,
  LIMITES,
  parseListaTexto,
  parsePreco,
} from '../src/lib/core';
import { importarJSON } from '../src/lib/validate';

const RUNS = Number(process.env.FUZZ_RUNS ?? 5000);
const corpusDir = join(dirname(fileURLToPath(import.meta.url)), 'corpus');
const seeds = readdirSync(corpusDir)
  .sort()
  .map((nome) => ({
    nome,
    conteudo: readFileSync(join(corpusDir, nome), 'utf-8'),
  }));

function invariantesTexto(s: string): boolean {
  const preco = parsePreco(s);
  const precoOk =
    preco === null ||
    (Number.isSafeInteger(preco) && preco >= 0 && preco <= LIMITES.precoCentavos);
  const itens = parseListaTexto(s);
  const listaOk =
    itens.length <= LIMITES.itensPorFilho &&
    itens.every(
      (i) => i.qtd >= 1 && i.qtd <= LIMITES.qtd && i.nome.length <= LIMITES.nome,
    );
  const coletivo = detectarColetivo(s);
  const csv = celulaCSV(s);
  // CSV nunca começa com caractere de fórmula sem o prefixo neutralizador.
  const csvOk = !/^[=+\-@\t\r|]/.test(csv);
  return precoOk && listaOk && typeof coletivo.coletivo === 'boolean' && csvOk;
}

describe('fuzz A46 — corpus de seeds (replay)', () => {
  it('corpus presente e não vazio', () => {
    expect(seeds.length).toBeGreaterThanOrEqual(4);
    expect(seeds.every((s) => s.conteudo.length > 0)).toBe(true);
  });

  it('cada seed atravessa todos os parsers sem lançar e nos limites', () => {
    for (const seed of seeds) {
      expect(invariantesTexto(seed.conteudo), seed.nome).toBe(true);
      for (const linha of seed.conteudo.split(/\r?\n/)) {
        expect(invariantesTexto(linha), `${seed.nome}: ${linha}`).toBe(true);
      }
      const estado = importarJSON(seed.conteudo);
      expect(estado === null || estado.versao === 1, seed.nome).toBe(true);
    }
  });

  it('seed de estado válido importa; inválido é recusado', () => {
    const valido = seeds.find((s) => s.nome === 'estado-valido.json');
    const invalido = seeds.find((s) => s.nome === 'estado-invalido.json');
    expect(valido && importarJSON(valido.conteudo)?.filhos).toHaveLength(1);
    expect(invalido && importarJSON(invalido.conteudo)).toBeNull();
  });
});

describe('fuzz A46 — propriedades (corrida dedicada)', () => {
  it('texto arbitrário: parsers nunca lançam e respeitam limites', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 5000 }), invariantesTexto),
      { numRuns: RUNS, examples: seeds.map((s) => [s.conteudo]) },
    );
  });

  it('preço: ida e volta formatar/parse em centavos', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: LIMITES.precoCentavos }),
        (centavos) => parsePreco(formatarBRL(centavos)) === centavos,
      ),
      { numRuns: RUNS },
    );
  });

  it('JSON arbitrário: importarJSON nunca lança', () => {
    fc.assert(
      fc.property(fc.jsonValue(), (v) => {
        const r = importarJSON(JSON.stringify(v));
        return r === null || r.versao === 1;
      }),
      { numRuns: RUNS },
    );
  });

  it('texto estruturado tipo lista: limites sempre respeitados', () => {
    const linha = fc
      .tuple(
        fc.integer({ min: 0, max: 100000 }),
        fc.string({ maxLength: 200 }),
      )
      .map(([qtd, nome]) => `${qtd}x ${nome}`);
    fc.assert(
      fc.property(fc.array(linha, { maxLength: 400 }), (linhas) => {
        const itens = parseListaTexto(linhas.join('\n'));
        return (
          itens.length <= LIMITES.itensPorFilho &&
          itens.every((i) => i.qtd >= 1 && i.qtd <= LIMITES.qtd)
        );
      }),
      { numRuns: Math.max(500, Math.floor(RUNS / 5)) },
    );
  });
});
