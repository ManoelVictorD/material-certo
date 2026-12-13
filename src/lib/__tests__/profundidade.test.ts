// Profundidade (auditoria 13/12, frente 3): fronteiras de preço/teto/
// orçamento, heurística de uso coletivo, comparação entre lojas,
// importação de lista e de JSON nos limites, CSV anti-fórmula e ids.
import { describe, expect, it } from 'vitest';
import {
  alertasItem, celulaCSV, comparacaoLojas, custoItem, detectarColetivo,
  exportarCSV, formatarBRL, menorPreco, normalizar, novoId, parseListaTexto,
  parsePreco, qtdComprar, resumoFilho, resumoGeral, resumoTexto,
  LIMITES, type Estado, type Filho, type Item,
} from '../core';
import { estadoDemo } from '../demo';
import { importarJSON } from '../validate';

function item(parcial: Partial<Item> = {}): Item {
  return {
    id: 'i1', nome: 'Caderno', qtd: 2, reaproveitados: 0, tetoCentavos: null,
    status: 'comprar', precos: [], manterMesmoColetivo: false, ...parcial,
  };
}
function filho(itens: Item[], parcial: Partial<Filho> = {}): Filho {
  return { id: 'f1', nome: 'Filho', escola: 'Escola', serie: '5º ano', orcamentoCentavos: null, itens, ...parcial };
}
const estado = (...filhos: Filho[]): Estado => ({ versao: 1, filhos });

describe('parsePreco — fronteiras', () => {
  it('zero, teto exato de sanidade e um centavo acima', () => {
    expect(parsePreco('0,00')).toBe(0);
    expect(parsePreco('0')).toBe(0);
    expect(parsePreco('1.000.000,00')).toBe(LIMITES.precoCentavos);
    expect(parsePreco('1.000.000,01')).toBeNull();
  });
  it('variações de digitação da família', () => {
    expect(parsePreco('  R$16,90  ')).toBe(1690);
    expect(parsePreco('r$ 16,90')).toBe(1690);
    expect(parsePreco('16,9')).toBe(1690);
    expect(parsePreco('1 234,56')).toBe(123456); // espaço interno é removido
  });
  it('rejeita sinal, expoente, vírgula dupla e texto longo', () => {
    for (const v of ['+5,00', '1e3', '12,34,56', '12..90', ',90', '12,', '9'.repeat(21)]) {
      expect(parsePreco(v), v).toBeNull();
    }
    expect(parsePreco(null as unknown as string)).toBeNull();
    expect(parsePreco(12.9 as unknown as string)).toBeNull();
  });
});

describe('formatarBRL — bordas', () => {
  it('negativo, milhões e fração truncada', () => {
    expect(formatarBRL(-1690)).toBe('-R$ 16,90');
    expect(formatarBRL(100_000_000)).toBe('R$ 1.000.000,00');
    expect(formatarBRL(1690.9)).toBe('R$ 16,90');
    expect(formatarBRL(5)).toBe('R$ 0,05');
  });
});

describe('normalizar e detectarColetivo', () => {
  it('normalizar tira acento/caixa/pontuação e colapsa espaço', () => {
    expect(normalizar('  Papel   HIGIÊNICO!! ')).toBe('papel higienico');
    expect(normalizar('')).toBe('');
    expect(normalizar('---')).toBe('');
  });
  it('plural e caixa alta continuam sinalizados, com termo e categoria', () => {
    const r = detectarColetivo('PAPEL HIGIÊNICO pacote com 12');
    expect(r.coletivo).toBe(true);
    expect(r.termo).toBe('papel higienico');
    expect(r.categoria).toContain('higiene');
    expect(detectarColetivo('sacos de lixo').coletivo).toBe(true);
    expect(detectarColetivo('detergentes').coletivo).toBe(true);
  });
  it('exclusões individuais vencem o termo coletivo', () => {
    expect(detectarColetivo('algodão colorido para arte').coletivo).toBe(false);
    expect(detectarColetivo('algodão').coletivo).toBe(true);
    expect(detectarColetivo('giz de cera').coletivo).toBe(false);
    expect(detectarColetivo('giz branco').coletivo).toBe(true);
  });
  it('termo embutido em outra palavra não sinaliza', () => {
    expect(detectarColetivo('balaozinho de festa do aluno').coletivo).toBe(false);
    expect(detectarColetivo('').coletivo).toBe(false);
  });
});

describe('quantidade, menor preço e alertas combinados', () => {
  it('reaproveitados negativos ou acima da qtd não geram compra negativa', () => {
    expect(qtdComprar(item({ qtd: 3, reaproveitados: -2 }))).toBe(3);
    expect(qtdComprar(item({ qtd: 0, reaproveitados: 0 }))).toBe(0);
  });
  it('menorPreco vazio é null e empate fica com o primeiro', () => {
    expect(menorPreco(item())).toBeNull();
    const i = item({ precos: [{ loja: 'A', precoCentavos: 100 }, { loja: 'B', precoCentavos: 100 }] });
    expect(menorPreco(i)?.loja).toBe('A');
    expect(custoItem(item({ precos: [] }))).toBe(0);
  });
  it('teto igual ao menor preço não alerta; um centavo acima alerta', () => {
    const igual = item({ tetoCentavos: 1000, precos: [{ loja: 'A', precoCentavos: 1000 }] });
    const acima = item({ tetoCentavos: 1000, precos: [{ loja: 'A', precoCentavos: 1001 }] });
    expect(alertasItem(igual)).not.toContain('acima-do-teto');
    expect(alertasItem(acima)).toContain('acima-do-teto');
  });
  it('contestado não gera alerta nenhum; coletivo+sem preço acumulam', () => {
    const contestado = item({ nome: 'Papel higiênico', status: 'contestado' });
    expect(alertasItem(contestado)).toEqual([]);
    const ambos = item({ nome: 'Papel higiênico' });
    expect(alertasItem(ambos)).toContain('coletivo');
    expect(alertasItem(ambos)).toContain('sem-preco');
  });
  it('reaproveitado total não pede preço', () => {
    const i = item({ qtd: 2, reaproveitados: 2, precos: [] });
    expect(alertasItem(i)).toContain('reaproveitado-total');
    expect(alertasItem(i)).not.toContain('sem-preco');
  });
});

describe('resumos — contagens e orçamento', () => {
  it('filho sem itens zera tudo e não estoura orçamento', () => {
    const r = resumoFilho(filho([], { orcamentoCentavos: 0 }));
    expect(r.totalCentavos).toBe(0);
    expect(r.acimaDoOrcamento).toBe(false);
    expect(resumoGeral(estado()).filhos).toBe(0);
  });
  it('orçamento igual ao total não estoura; um centavo a menos estoura', () => {
    const itens = [item({ qtd: 1, precos: [{ loja: 'A', precoCentavos: 1000 }] })];
    expect(resumoFilho(filho(itens, { orcamentoCentavos: 1000 })).acimaDoOrcamento).toBe(false);
    expect(resumoFilho(filho(itens, { orcamentoCentavos: 999 })).acimaDoOrcamento).toBe(true);
    expect(resumoGeral(estado(filho(itens, { orcamentoCentavos: 999 }))).acimaDoOrcamento).toBe(true);
  });
  it('economia de reaproveitamento é limitada à quantidade pedida', () => {
    const i = item({ qtd: 2, reaproveitados: 10, precos: [{ loja: 'A', precoCentavos: 500 }] });
    expect(resumoFilho(filho([i])).economiaReaproveitamentoCentavos).toBe(1000);
  });
  it('contagens por status e total falta x comprado', () => {
    const r = resumoFilho(filho([
      item({ id: 'a', qtd: 1, precos: [{ loja: 'A', precoCentavos: 100 }] }),
      item({ id: 'b', qtd: 1, status: 'comprado', precos: [{ loja: 'A', precoCentavos: 200 }] }),
      item({ id: 'c', qtd: 1, status: 'contestado', precos: [{ loja: 'A', precoCentavos: 400 }] }),
      item({ id: 'd', qtd: 1, reaproveitados: 1, precos: [{ loja: 'A', precoCentavos: 800 }] }),
    ]));
    expect(r.itens).toBe(4);
    expect(r.itensComprar).toBe(1);
    expect(r.itensComprados).toBe(1);
    expect(r.itensContestados).toBe(1);
    expect(r.totalCentavos).toBe(300);
    expect(r.totalFaltaCentavos).toBe(100);
    expect(r.totalCompradoCentavos).toBe(200);
  });
});

describe('comparacaoLojas — cobertura e economia', () => {
  it('loja incompleta nunca é eleita e economia fica zero', () => {
    const c = comparacaoLojas(estado(filho([
      item({ id: 'a', qtd: 1, precos: [{ loja: 'A', precoCentavos: 100 }] }),
      item({ id: 'b', qtd: 1, precos: [{ loja: 'B', precoCentavos: 100 }] }),
    ])));
    expect(c.lojas).toHaveLength(2);
    expect(c.lojaCompletaMaisBarata).toBeNull();
    expect(c.economiaCestaDivididaCentavos).toBe(0);
    expect(c.cestaDivididaCentavos).toBe(200);
    expect(c.lojas.every((l) => l.itensFaltantes === 1 && !l.completa)).toBe(true);
  });
  it('contestado e reaproveitado total ficam fora da comparação', () => {
    const c = comparacaoLojas(estado(filho([
      item({ id: 'a', qtd: 1, status: 'contestado', precos: [{ loja: 'A', precoCentavos: 999 }] }),
      item({ id: 'b', qtd: 1, reaproveitados: 1, precos: [{ loja: 'A', precoCentavos: 999 }] }),
      item({ id: 'c', qtd: 1, precos: [{ loja: 'A', precoCentavos: 100 }] }),
    ])));
    expect(c.cestaDivididaCentavos).toBe(100);
    expect(c.lojas[0].itensPrecificados).toBe(1);
    expect(c.lojas[0].completa).toBe(true);
  });
  it('mesma loja com acento/caixa diferentes é uma loja só', () => {
    const c = comparacaoLojas(estado(filho([
      item({ id: 'a', qtd: 1, precos: [{ loja: 'Papelaria São José', precoCentavos: 300 }] }),
      item({ id: 'b', qtd: 1, precos: [{ loja: 'papelaria sao jose', precoCentavos: 200 }] }),
    ])));
    expect(c.lojas).toHaveLength(1);
    expect(c.lojas[0].totalCentavos).toBe(500);
    expect(c.lojas[0].completa).toBe(true);
  });
  it('lojas ordenadas da mais barata para a mais cara', () => {
    const c = comparacaoLojas(estado(filho([
      item({ id: 'a', qtd: 1, precos: [{ loja: 'Cara', precoCentavos: 900 }, { loja: 'Barata', precoCentavos: 100 }] }),
    ])));
    expect(c.lojas.map((l) => l.loja)).toEqual(['Barata', 'Cara']);
    expect(c.economiaCestaDivididaCentavos).toBe(0); // cesta = loja completa mais barata
  });
});

describe('parseListaTexto — formatos e limites', () => {
  it('CRLF, bullet, enumeração e sufixo com unidade', () => {
    const itens = parseListaTexto('• 2 cadernos\r\n3) borrachas\r\ncola branca - 2 un\r\ntesoura;');
    expect(itens).toEqual([
      { nome: 'cadernos', qtd: 2 },
      { nome: 'borrachas', qtd: 1 }, // "3)" é enumeração da lista, não quantidade
      { nome: 'cola branca', qtd: 2 },
      { nome: 'tesoura', qtd: 1 },
    ]);
  });
  it('quantidade antes de palavra com acento não é especificação (regressão lápis)', () => {
    expect(parseListaTexto('- 4 lápis HB')).toEqual([{ nome: 'lápis HB', qtd: 4 }]);
    expect(parseListaTexto('2 réguas 30cm')).toEqual([{ nome: 'réguas 30cm', qtd: 2 }]);
    expect(parseListaTexto('96 folhas caderno')).toEqual([{ nome: '96 folhas caderno', qtd: 1 }]);
    expect(parseListaTexto('500 ml de cola')).toEqual([{ nome: '500 ml de cola', qtd: 1 }]);
  });
  it('cabeçalho com número não é ignorado; linha curta é', () => {
    const itens = parseListaTexto('Turma 2027\nx\n\ncaderno');
    expect(itens.map((i) => i.nome)).toContain('caderno');
    expect(itens.map((i) => i.nome)).not.toContain('x');
  });
  it('limite de 300 itens e entrada não-texto', () => {
    const muitas = Array.from({ length: 400 }, (_, i) => `item numero ${i}`).join('\n');
    expect(parseListaTexto(muitas)).toHaveLength(LIMITES.itensPorFilho);
    expect(parseListaTexto(null as unknown as string)).toEqual([]);
    expect(parseListaTexto('')).toEqual([]);
  });
});

describe('exportação CSV/texto — injeção e estados', () => {
  it('celulaCSV neutraliza todos os prefixos de fórmula e aspas', () => {
    for (const v of ['=cmd', '+cmd', '-cmd', '@cmd', '\t=cmd', '|cmd']) {
      expect(celulaCSV(v).startsWith("'"), v).toBe(true);
    }
    expect(celulaCSV('a"b')).toBe('"a""b"');
    expect(celulaCSV('linha1\nlinha2')).toContain('"');
    expect(celulaCSV('')).toBe('');
  });
  it('CSV escapa nome hostil de filho/item e marca coletivo', () => {
    const csv = exportarCSV(estado(filho(
      [item({ nome: '=HYPERLINK("x")', qtd: 1 }), item({ id: 'b', nome: 'Papel higiênico', qtd: 1 })],
      { nome: '@filho' },
    )));
    expect(csv).toContain("'@filho");
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).toContain('sinalizado');
    expect(csv.endsWith('\r\n')).toBe(true);
  });
  it('resumoTexto distingue contestado, reaproveitado e sem preço', () => {
    const texto = resumoTexto(estado(filho([
      item({ id: 'a', nome: 'Papel higiênico', status: 'contestado' }),
      item({ id: 'b', nome: 'Mochila', qtd: 1, reaproveitados: 1 }),
      item({ id: 'c', nome: 'Caderno', qtd: 1 }),
    ])));
    expect(texto).toContain('[riscado/contestado] Papel higiênico');
    expect(texto).toContain('[reaproveitado] Mochila');
    expect(texto).toContain('sem preço pesquisado');
  });
});

describe('importarJSON — limites do schema', () => {
  const base = () => JSON.parse(JSON.stringify(estadoDemo())) as Estado;
  it('demo é válida e ids são únicos', () => {
    const e = estadoDemo();
    const ids = e.filhos.flatMap((f) => [f.id, ...f.itens.map((i) => i.id)]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(importarJSON(JSON.stringify(e))).not.toBeNull();
  });
  it('rejeita estouro de filhos/itens/preços e aceita o limite exato', () => {
    const muitosFilhos = estado(...Array.from({ length: LIMITES.filhos + 1 }, (_, i) => filho([], { id: `f${i}` })));
    expect(importarJSON(JSON.stringify(muitosFilhos))).toBeNull();
    const noLimite = estado(...Array.from({ length: LIMITES.filhos }, (_, i) => filho([], { id: `f${i}` })));
    expect(importarJSON(JSON.stringify(noLimite))).not.toBeNull();
    const muitosItens = base();
    muitosItens.filhos[0].itens = Array.from({ length: LIMITES.itensPorFilho + 1 }, (_, i) => item({ id: `i${i}` }));
    expect(importarJSON(JSON.stringify(muitosItens))).toBeNull();
    const muitosPrecos = base();
    muitosPrecos.filhos[0].itens[0].precos = Array.from(
      { length: LIMITES.precosPorItem + 1 }, (_, i) => ({ loja: `L${i}`, precoCentavos: 100 }),
    );
    expect(importarJSON(JSON.stringify(muitosPrecos))).toBeNull();
  });
  it('rejeita float em centavos, status inventado, nome vazio e id de item duplicado entre filhos', () => {
    const float = base(); float.filhos[0].itens[0].precos[0].precoCentavos = 10.5;
    expect(importarJSON(JSON.stringify(float))).toBeNull();
    const status = base(); (status.filhos[0].itens[0] as { status: string }).status = 'talvez';
    expect(importarJSON(JSON.stringify(status))).toBeNull();
    const nome = base(); nome.filhos[0].nome = '   ';
    expect(importarJSON(JSON.stringify(nome))).toBeNull();
    const dup = base(); dup.filhos[1].itens[0].id = dup.filhos[0].itens[0].id;
    expect(importarJSON(JSON.stringify(dup))).toBeNull();
  });
  it('rejeita texto gigante e não-texto sem lançar', () => {
    expect(importarJSON('x'.repeat(5_000_001))).toBeNull();
    expect(importarJSON(null as unknown as string)).toBeNull();
    expect(importarJSON('null')).toBeNull();
    expect(importarJSON('[1,2]')).toBeNull();
  });
  it('campos extras são descartados na importação', () => {
    const e = base() as Estado & { admin?: boolean };
    e.admin = true;
    const volta = importarJSON(JSON.stringify(e)) as (Estado & { admin?: boolean }) | null;
    expect(volta).not.toBeNull();
    expect(volta?.admin).toBeUndefined();
  });
});

describe('novoId', () => {
  it('ids únicos em sequência e prefixo respeitado', () => {
    const ids = new Set(Array.from({ length: 200 }, () => novoId('item')));
    expect(ids.size).toBe(200);
    expect([...ids][0].startsWith('item-')).toBe(true);
  });
});
