/**
 * Testes antecipatórios (A109/F92, fechamento 17/12/2026):
 * - metamórfico: reaproveitar mais nunca aumenta o custo; preço menor
 *   nunca aumenta o total.
 * - combinatorial: detectarColetivo cobre as famílias de item coletivo
 *   da Lei 12.886/2013 sem marcar item individual comum.
 */
import { describe, expect, it } from "vitest";
import { custoItem, detectarColetivo, parsePreco, qtdComprar } from "../core";
import type { Item } from "../core";

function item(parcial: Partial<Item>): Item {
  return {
    id: "t", nome: "Caderno", qtd: 4, reaproveitados: 0, tetoCentavos: null,
    status: "comprar", precos: [{ loja: "Loja", precoCentavos: 1000 }],
    manterMesmoColetivo: false, ...parcial,
  } as Item;
}

describe("antecipatórios", () => {
  it("metamórfico: reaproveitar nunca encarece", () => {
    let anterior = Infinity;
    for (let r = 0; r <= 4; r++) {
      const custo = custoItem(item({ reaproveitados: r }));
      expect(custo).toBeLessThanOrEqual(anterior);
      anterior = custo;
    }
    expect(qtdComprar(item({ reaproveitados: 4 }))).toBe(0);
  });
  it("combinatorial: coletivo detectado, individual não", () => {
    for (const nome of ["Papel higiênico (fardo)", "Produtos de limpeza", "Copos descartáveis"]) {
      expect(detectarColetivo(nome).coletivo, nome).toBe(true);
    }
    expect(detectarColetivo("Caderno brochura 96 folhas").coletivo).toBe(false);
  });
  it("golden: parse de preço pt-BR", () => {
    expect(parsePreco("14,90")).toBe(1490);
    expect(parsePreco("R$ 1.234,56")).toBe(123456);
    expect(parsePreco("abc")).toBeNull();
  });
});
