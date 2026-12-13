import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  alertasItem,
  celulaCSV,
  comparacaoLojas,
  custoItem,
  detectarColetivo,
  exportarCSV,
  formatarBRL,
  menorPreco,
  parseListaTexto,
  parsePreco,
  qtdComprar,
  resumoFilho,
  resumoGeral,
  resumoTexto,
  type Estado,
  type Item,
} from '../core';
import { estadoDemo } from '../demo';
import { importarJSON } from '../validate';

function item(parcial: Partial<Item> = {}): Item {
  return {
    id: 'i1', nome: 'Caderno', qtd: 2, reaproveitados: 0, tetoCentavos: null,
    status: 'comprar', precos: [], manterMesmoColetivo: false, ...parcial,
  };
}

describe('parsePreco', () => {
  it('aceita formatos brasileiros', () => {
    expect(parsePreco('16,90')).toBe(1690);
    expect(parsePreco('R$ 1.234,56')).toBe(123456);
    expect(parsePreco('12.90')).toBe(1290);
    expect(parsePreco('1.234')).toBe(123400);
    expect(parsePreco('25')).toBe(2500);
    expect(parsePreco('0,05')).toBe(5);
    expect(parsePreco('7,5')).toBe(750);
  });
  it('recusa inválidos', () => {
    for (const v of ['', 'abc', '-5,00', '1,234', '12,345', 'R$', '1.2.3,4', '99999999,00']) {
      expect(parsePreco(v)).toBeNull();
    }
  });
  it('fuzz: nunca lança e resultado é centavos sãos', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 40 }), (s) => {
        const r = parsePreco(s);
        return r === null || (Number.isSafeInteger(r) && r >= 0 && r <= 100_000_000);
      }),
      { numRuns: 500 },
    );
  });
  it('fuzz: ida e volta formatar/parse', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 10_000_000 }), (centavos) => {
        return parsePreco(formatarBRL(centavos)) === centavos;
      }),
      { numRuns: 300 },
    );
  });
});

describe('formatarBRL', () => {
  it('formata com milhar e centavos', () => {
    expect(formatarBRL(0)).toBe('R$ 0,00');
    expect(formatarBRL(1690)).toBe('R$ 16,90');
    expect(formatarBRL(123456)).toBe('R$ 1.234,56');
  });
});

describe('detectarColetivo (Lei 12.886/2013)', () => {
  it('sinaliza uso coletivo clássico', () => {
    for (const nome of [
      'Papel higiênico', 'copos descartáveis 200ml', 'Produtos de limpeza',
      'detergente neutro', 'saco de lixo 50L', 'caneta para quadro branco',
      'toner para impressora', 'álcool gel 500ml', 'giz branco caixa',
    ]) {
      expect(detectarColetivo(nome).coletivo, nome).toBe(true);
    }
  });
  it('não sinaliza material individual do aluno', () => {
    for (const nome of [
      'Caderno pautado', 'lápis grafite HB', 'cola branca do aluno',
      'tesoura sem ponta', 'tinta guache', 'mochila', 'borracha', 'régua 30cm',
      'papel sulfite A4 (uso do aluno)', 'caneta esferográfica azul',
    ]) {
      expect(detectarColetivo(nome).coletivo, nome).toBe(false);
    }
  });
  it('fuzz: nunca lança em texto arbitrário', () => {
    fc.assert(fc.property(fc.string({ maxLength: 200 }), (s) => {
      const r = detectarColetivo(s);
      return typeof r.coletivo === 'boolean';
    }), { numRuns: 300 });
  });
});

describe('quantidades, teto e custo', () => {
  it('reaproveitamento reduz a comprar', () => {
    expect(qtdComprar(item({ qtd: 4, reaproveitados: 1 }))).toBe(3);
    expect(qtdComprar(item({ qtd: 1, reaproveitados: 5 }))).toBe(0);
  });
  it('contestado sai do total', () => {
    const i = item({ status: 'contestado', precos: [{ loja: 'A', precoCentavos: 1000 }] });
    expect(qtdComprar(i)).toBe(0);
    expect(custoItem(i)).toBe(0);
  });
  it('custo usa menor preço', () => {
    const i = item({ qtd: 3, precos: [
      { loja: 'A', precoCentavos: 2000 }, { loja: 'B', precoCentavos: 1500 },
    ] });
    expect(menorPreco(i)?.loja).toBe('B');
    expect(custoItem(i)).toBe(4500);
  });
  it('alerta acima do teto só quando menor preço passa do teto', () => {
    const acima = item({ tetoCentavos: 1000, precos: [{ loja: 'A', precoCentavos: 1200 }] });
    const dentro = item({ tetoCentavos: 1000, precos: [
      { loja: 'A', precoCentavos: 1200 }, { loja: 'B', precoCentavos: 900 },
    ] });
    expect(alertasItem(acima)).toContain('acima-do-teto');
    expect(alertasItem(dentro)).not.toContain('acima-do-teto');
  });
  it('alerta sem preço e reaproveitado total', () => {
    expect(alertasItem(item())).toContain('sem-preco');
    expect(alertasItem(item({ qtd: 1, reaproveitados: 1 }))).toContain('reaproveitado-total');
  });
  it('manter mesmo coletivo silencia o alerta daquele item', () => {
    const i = item({ nome: 'Papel higiênico', manterMesmoColetivo: true });
    expect(alertasItem(i)).not.toContain('coletivo');
  });
});

describe('resumos', () => {
  it('demo: totais coerentes e coletivos sinalizados', () => {
    const estado = estadoDemo();
    const geral = resumoGeral(estado);
    expect(geral.filhos).toBe(2);
    expect(geral.itensColetivosSinalizados).toBe(3);
    expect(geral.totalCentavos).toBeGreaterThan(0);
    expect(geral.economiaReaproveitamentoCentavos).toBeGreaterThan(0);
    const alice = resumoFilho(estado.filhos[0]);
    // 3 cadernos×16,90 + 4 lápis×2,20 + 2 papel hig.×12,90 + estojo 22,90
    expect(alice.totalCentavos).toBe(3 * 1690 + 4 * 220 + 2 * 1290 + 2290);
    expect(alice.totalCompradoCentavos).toBe(2290);
  });
  it('orçamento estourado é sinalizado', () => {
    const estado = estadoDemo();
    estado.filhos[0].orcamentoCentavos = 1000;
    expect(resumoFilho(estado.filhos[0]).acimaDoOrcamento).toBe(true);
  });
  it('fuzz: total geral = soma dos filhos', () => {
    fc.assert(
      fc.property(
        fc.array(fc.record({
          qtd: fc.integer({ min: 0, max: 20 }),
          reap: fc.integer({ min: 0, max: 20 }),
          preco: fc.integer({ min: 0, max: 100000 }),
        }), { maxLength: 30 }),
        (specs) => {
          const estado: Estado = {
            versao: 1,
            filhos: [{
              id: 'f', nome: 'F', escola: '', serie: '', orcamentoCentavos: null,
              itens: specs.map((s, idx) => item({
                id: `i${idx}`, qtd: s.qtd, reaproveitados: s.reap,
                precos: [{ loja: 'A', precoCentavos: s.preco }],
              })),
            }],
          };
          return resumoGeral(estado).totalCentavos === resumoFilho(estado.filhos[0]).totalCentavos
            && resumoGeral(estado).totalCentavos >= 0;
        },
      ),
      { numRuns: 200 },
    );
  });
});

describe('comparacaoLojas', () => {
  it('cesta dividida <= loja completa mais barata', () => {
    const c = comparacaoLojas(estadoDemo());
    expect(c.lojas.length).toBe(2);
    expect(c.cestaDivididaCentavos).toBeGreaterThan(0);
    if (c.lojaCompletaMaisBarata) {
      expect(c.cestaDivididaCentavos).toBeLessThanOrEqual(c.lojaCompletaMaisBarata.totalCentavos);
      expect(c.economiaCestaDivididaCentavos).toBe(
        c.lojaCompletaMaisBarata.totalCentavos - c.cestaDivididaCentavos,
      );
    }
  });
  it('loja repetida no item vale o menor preço dela', () => {
    const estado: Estado = { versao: 1, filhos: [{
      id: 'f', nome: 'F', escola: '', serie: '', orcamentoCentavos: null,
      itens: [item({ qtd: 1, precos: [
        { loja: 'Loja A', precoCentavos: 2000 }, { loja: 'loja a', precoCentavos: 1500 },
      ] })],
    }] };
    const c = comparacaoLojas(estado);
    expect(c.lojas).toHaveLength(1);
    expect(c.lojas[0].totalCentavos).toBe(1500);
  });
  it('sem preços, comparação vazia', () => {
    const c = comparacaoLojas({ versao: 1, filhos: [] });
    expect(c.lojas).toEqual([]);
    expect(c.cestaDivididaCentavos).toBe(0);
  });
});

describe('parseListaTexto (importação da lista da escola)', () => {
  it('entende formatos comuns', () => {
    const itens = parseListaTexto(
      'Lista de material escolar\n2x caderno pautado\n- 4 lápis HB\ncola branca - 2\ntesoura sem ponta\n1. borracha',
    );
    expect(itens).toEqual([
      { nome: 'caderno pautado', qtd: 2 },
      { nome: 'lápis HB', qtd: 4 },
      { nome: 'cola branca', qtd: 2 },
      { nome: 'tesoura sem ponta', qtd: 1 },
      { nome: 'borracha', qtd: 1 },
    ]);
  });
  it('limita quantidade e tamanho', () => {
    const itens = parseListaTexto('9999x caderno\n' + 'x'.repeat(500));
    expect(itens[0].qtd).toBeLessThanOrEqual(999);
    expect(itens[1].nome.length).toBeLessThanOrEqual(120);
  });
  it('fuzz: texto arbitrário nunca lança e respeita limites', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 5000 }), (s) => {
        const itens = parseListaTexto(s);
        return itens.length <= 300
          && itens.every((i) => i.qtd >= 1 && i.qtd <= 999 && i.nome.length <= 120);
      }),
      { numRuns: 300 },
    );
  });
});

describe('exportação', () => {
  it('CSV neutraliza injeção de fórmula', () => {
    expect(celulaCSV('=2+2')).toBe("'=2+2");
    expect(celulaCSV('@SUM(A1)')).toBe("'@SUM(A1)");
    expect(celulaCSV('a;b')).toBe('"a;b"');
    expect(celulaCSV('normal')).toBe('normal');
  });
  it('CSV da demo tem cabeçalho e linhas por item', () => {
    const csv = exportarCSV(estadoDemo());
    expect(csv).toContain('Lei 12.886/2013');
    expect(csv.split('\r\n').filter(Boolean)).toHaveLength(1 + 9);
    expect(csv).toContain('sinalizado');
  });
  it('resumo em texto traz total geral', () => {
    const texto = resumoTexto(estadoDemo());
    expect(texto).toContain('Total geral estimado');
    expect(texto).toContain('Alice (exemplo)');
  });
});

describe('importarJSON (entrada não confiável)', () => {
  it('aceita o próprio export', () => {
    const estado = estadoDemo();
    expect(importarJSON(JSON.stringify(estado))?.filhos).toHaveLength(2);
  });
  it('recusa lixo, schema errado e valores fora do limite', () => {
    expect(importarJSON('não é json')).toBeNull();
    expect(importarJSON('{"versao":2,"filhos":[]}')).toBeNull();
    const mau = estadoDemo();
    mau.filhos[0].itens[0].qtd = 99999;
    expect(importarJSON(JSON.stringify(mau))).toBeNull();
    const precoMau = estadoDemo();
    precoMau.filhos[0].itens[0].precos[0].precoCentavos = -5;
    expect(importarJSON(JSON.stringify(precoMau))).toBeNull();
  });
  it('fuzz: JSON arbitrário nunca lança', () => {
    fc.assert(
      fc.property(fc.jsonValue(), (v) => {
        const r = importarJSON(JSON.stringify(v));
        return r === null || r.versao === 1;
      }),
      { numRuns: 300 },
    );
  });
});

// --- Auditoria 13/12: regressões M5/M6/M7 ---

describe('auditoria 13/12', () => {
  it('giz de cera e esponja de pintura não são coletivos (M6)', () => {
    expect(detectarColetivo('caixa de giz de cera 12 cores').coletivo).toBe(false);
    expect(detectarColetivo('esponja para pintura').coletivo).toBe(false);
    expect(detectarColetivo('giz para quadro').coletivo).toBe(true);
  });
  it('96 folhas é especificação, não quantidade (M7)', () => {
    const [item] = parseListaTexto('96 folhas caderno pautado');
    expect(item.qtd).toBe(1);
    expect(item.nome).toContain('96 folhas');
  });
  it('CSV neutraliza fórmula com espaço antes (M7)', () => {
    expect(celulaCSV(' =2+5+cmd').startsWith("'")).toBe(true);
  });
  it('ids duplicados são rejeitados na importação (M5)', () => {
    const estado = {
      versao: 1,
      filhos: [
        { id: 'dup', nome: 'A', escola: '', serie: '', orcamentoCentavos: null, itens: [] },
        { id: 'dup', nome: 'B', escola: '', serie: '', orcamentoCentavos: null, itens: [] },
      ],
    };
    expect(importarJSON(JSON.stringify(estado))).toBeNull();
  });
});
