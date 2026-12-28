import { describe, expect, it } from 'vitest';
import { alertasItem, type Item } from '../core';

// ESP-14, teste baseado em lista de verificação (ISTQB CTFL v4.0,
// seção 4.4.3), passada de 2026-12-28. Regra central: os alertas do
// item da lista escolar, coletivo proibido, reaproveitamento total,
// falta de preço e preço acima do teto. Cobertura declarada: a
// lista cobre 7 de 7 itens da regra, sendo item comum sem alerta,
// coletivo sinalizado, coletivo mantido pela família, reaproveitado
// total, sem preço pesquisado, acima do teto e item contestado sem
// alerta de coletivo nem de reaproveitamento.
function item(parcial: Partial<Item> = {}): Item {
  return {
    id: 'i1',
    nome: 'Caderno',
    qtd: 2,
    reaproveitados: 0,
    tetoCentavos: null,
    status: 'comprar',
    precos: [{ loja: 'Papelaria', precoCentavos: 1500 }],
    manterMesmoColetivo: false,
    ...parcial,
  };
}

const LISTA = [
  {
    item: 'item comum com preço dentro do teto não gera alerta',
    verificar: () => {
      expect(alertasItem(item({ tetoCentavos: 2000 }))).toEqual([]);
    },
  },
  {
    item: 'material de uso coletivo é sinalizado pela lei',
    verificar: () => {
      expect(alertasItem(item({ nome: 'Papel higiênico' }))).toContain('coletivo');
    },
  },
  {
    item: 'coletivo mantido pela família não volta a alertar',
    verificar: () => {
      const alertas = alertasItem(
        item({ nome: 'Papel higiênico', manterMesmoColetivo: true }),
      );
      expect(alertas).not.toContain('coletivo');
    },
  },
  {
    item: 'reaproveitamento de tudo dispensa compra e preço',
    verificar: () => {
      const alertas = alertasItem(item({ reaproveitados: 2, precos: [] }));
      expect(alertas).toEqual(['reaproveitado-total']);
    },
  },
  {
    item: 'item a comprar sem preço pesquisado alerta falta de preço',
    verificar: () => {
      expect(alertasItem(item({ precos: [] }))).toEqual(['sem-preco']);
    },
  },
  {
    item: 'menor preço acima do teto alerta, abaixo não',
    verificar: () => {
      expect(alertasItem(item({ tetoCentavos: 1000 }))).toEqual(['acima-do-teto']);
      expect(alertasItem(item({ tetoCentavos: 1500 }))).toEqual([]);
    },
  },
  {
    item: 'item contestado não recebe alerta de coletivo nem de reaproveitado',
    verificar: () => {
      const alertas = alertasItem(
        item({ nome: 'Papel higiênico', status: 'contestado', reaproveitados: 2 }),
      );
      expect(alertas).not.toContain('coletivo');
      expect(alertas).not.toContain('reaproveitado-total');
    },
  },
];

describe('ESP-14 lista de verificação dos alertas do item', () => {
  for (const caso of LISTA) {
    it(caso.item, caso.verificar);
  }
  it('a lista executada tem os 7 itens declarados', () => {
    expect(LISTA).toHaveLength(7);
  });
});
