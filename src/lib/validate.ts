// Validação de estado (Zod) — usada no renderer (importação/localStorage)
// e no processo main do Electron (nunca se confia no renderer, D2).
import { z } from 'zod';
import { LIMITES } from './core';

const centavos = z.number().int().min(0).max(LIMITES.precoCentavos);

export const precoLojaSchema = z.object({
  loja: z.string().trim().min(1).max(LIMITES.loja),
  precoCentavos: centavos,
});

export const itemSchema = z.object({
  id: z.string().min(1).max(80),
  nome: z.string().trim().min(1).max(LIMITES.nome),
  qtd: z.number().int().min(0).max(LIMITES.qtd),
  reaproveitados: z.number().int().min(0).max(LIMITES.qtd),
  tetoCentavos: centavos.nullable(),
  status: z.enum(['comprar', 'comprado', 'contestado']),
  precos: z.array(precoLojaSchema).max(LIMITES.precosPorItem),
  manterMesmoColetivo: z.boolean(),
});

export const filhoSchema = z.object({
  id: z.string().min(1).max(80),
  nome: z.string().trim().min(1).max(LIMITES.nome),
  escola: z.string().trim().max(LIMITES.nome),
  serie: z.string().trim().max(60),
  orcamentoCentavos: centavos.nullable(),
  itens: z.array(itemSchema).max(LIMITES.itensPorFilho),
});

export const estadoSchema = z.object({
  versao: z.literal(1),
  filhos: z.array(filhoSchema).max(LIMITES.filhos),
});

/** Importa JSON exportado (texto não confiável) com limite de tamanho. */
export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    const parsed = estadoSchema.safeParse(JSON.parse(texto));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
