// Demonstração com família FICTÍCIA. Todos os preços são EXEMPLOS
// inventados para mostrar a comparação — rotulados como exemplo na tela,
// nunca apresentados como preço real de loja alguma.
import type { Estado } from './core';

export function estadoDemo(): Estado {
  return {
    versao: 1,
    filhos: [
      {
        id: 'filho-demo-1',
        nome: 'Alice (exemplo)',
        escola: 'Escola Exemplo Central',
        serie: '5º ano — 2027',
        orcamentoCentavos: 45000,
        itens: [
          {
            id: 'item-demo-1', nome: 'Caderno pautado 96 folhas', qtd: 4, reaproveitados: 1,
            tetoCentavos: 1800, status: 'comprar', manterMesmoColetivo: false,
            precos: [
              { loja: 'Papelaria Exemplo A', precoCentavos: 1690 },
              { loja: 'Papelaria Exemplo B', precoCentavos: 1990 },
            ],
          },
          {
            id: 'item-demo-2', nome: 'Lápis grafite HB', qtd: 6, reaproveitados: 2,
            tetoCentavos: 300, status: 'comprar', manterMesmoColetivo: false,
            precos: [
              { loja: 'Papelaria Exemplo A', precoCentavos: 250 },
              { loja: 'Papelaria Exemplo B', precoCentavos: 220 },
            ],
          },
          {
            id: 'item-demo-3', nome: 'Mochila escolar', qtd: 1, reaproveitados: 1,
            tetoCentavos: 15000, status: 'comprar', manterMesmoColetivo: false,
            precos: [{ loja: 'Papelaria Exemplo B', precoCentavos: 13990 }],
          },
          {
            id: 'item-demo-4', nome: 'Papel higiênico (pacote)', qtd: 2, reaproveitados: 0,
            tetoCentavos: null, status: 'comprar', manterMesmoColetivo: false,
            precos: [{ loja: 'Papelaria Exemplo A', precoCentavos: 1290 }],
          },
          {
            id: 'item-demo-5', nome: 'Copos descartáveis 200ml', qtd: 1, reaproveitados: 0,
            tetoCentavos: null, status: 'comprar', manterMesmoColetivo: false,
            precos: [],
          },
          {
            id: 'item-demo-6', nome: 'Estojo escolar', qtd: 1, reaproveitados: 0,
            tetoCentavos: 2500, status: 'comprado', manterMesmoColetivo: false,
            precos: [{ loja: 'Papelaria Exemplo A', precoCentavos: 2290 }],
          },
        ],
      },
      {
        id: 'filho-demo-2',
        nome: 'Bento (exemplo)',
        escola: 'Colégio Exemplo do Bairro',
        serie: '2º ano — 2027',
        orcamentoCentavos: 30000,
        itens: [
          {
            id: 'item-demo-7', nome: 'Caderno de desenho', qtd: 2, reaproveitados: 0,
            tetoCentavos: 1500, status: 'comprar', manterMesmoColetivo: false,
            precos: [
              { loja: 'Papelaria Exemplo A', precoCentavos: 1490 },
              { loja: 'Papelaria Exemplo B', precoCentavos: 1350 },
            ],
          },
          {
            id: 'item-demo-8', nome: 'Tinta guache 6 cores', qtd: 1, reaproveitados: 0,
            tetoCentavos: 2000, status: 'comprar', manterMesmoColetivo: false,
            precos: [{ loja: 'Papelaria Exemplo A', precoCentavos: 2490 }],
          },
          {
            id: 'item-demo-9', nome: 'Produtos de limpeza', qtd: 1, reaproveitados: 0,
            tetoCentavos: null, status: 'comprar', manterMesmoColetivo: false,
            precos: [],
          },
        ],
      },
    ],
  };
}
