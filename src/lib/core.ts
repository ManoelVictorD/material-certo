// Material Certo — núcleo puro (sem rede, sem disco, sem DOM).
//
// Regras de negócio:
// - Lista de material escolar 2027 por filho (vários filhos/escolas).
// - Teto de preço por item: alerta quando o menor preço pesquisado passa
//   do teto definido pela família.
// - Material de uso coletivo: a Lei nº 12.886, de 26 de novembro de 2013,
//   acrescentou o § 7º ao art. 1º da Lei nº 9.870/1999 — é nula a cláusula
//   que obrigue o contratante a pagar adicional ou fornecer material
//   escolar de uso coletivo. O app SINALIZA itens que parecem de uso
//   coletivo (lista de termos usuais dos Procons) para a família riscar/
//   contestar; a decisão final é sempre da família (o app não é parecer
//   jurídico — ver README).
// - Reaproveitamento do ano anterior reduz a quantidade a comprar.
// - Comparação de preços entre lojas é entrada manual da família; preço
//   de exemplo da demonstração é rotulado como exemplo, nunca dado real.
// - Dinheiro é sempre centavos inteiros (nunca float).

export type StatusItem = 'comprar' | 'comprado' | 'contestado';

export interface PrecoLoja {
  loja: string;
  precoCentavos: number;
}

export interface Item {
  id: string;
  nome: string;
  qtd: number;
  /** Quantos já existem em casa (ano anterior) e serão reaproveitados. */
  reaproveitados: number;
  /** Teto de preço unitário definido pela família (centavos) ou null. */
  tetoCentavos: number | null;
  status: StatusItem;
  precos: PrecoLoja[];
  /** Família revisou o alerta de uso coletivo e decidiu manter o item. */
  manterMesmoColetivo: boolean;
}

export interface Filho {
  id: string;
  nome: string;
  escola: string;
  serie: string;
  /** Orçamento total opcional para este filho (centavos) ou null. */
  orcamentoCentavos: number | null;
  itens: Item[];
}

export interface Estado {
  versao: 1;
  filhos: Filho[];
}

export const LIMITES = {
  filhos: 20,
  itensPorFilho: 300,
  precosPorItem: 12,
  nome: 120,
  loja: 60,
  qtd: 999,
  precoCentavos: 100_000_000, // R$ 1.000.000,00 — teto sanidade anti-overflow
} as const;

/** Remove acentos, baixa caixa e colapsa espaços (comparação de termos). */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

// Termos que os Procons costumam apontar como material de uso coletivo
// (limpeza, higiene, escritório da instituição, manutenção). É heurística
// de sinalização, não decisão jurídica: item pedagógico de uso individual
// (caderno, lápis, cola do aluno) NÃO entra aqui de propósito.
const TERMOS_COLETIVOS: ReadonlyArray<{ termo: string; categoria: string }> = [
  { termo: 'papel higienico', categoria: 'higiene da instituição' },
  { termo: 'papel toalha', categoria: 'higiene da instituição' },
  { termo: 'guardanapo', categoria: 'higiene da instituição' },
  { termo: 'lenco descartavel', categoria: 'higiene da instituição' },
  { termo: 'copo descartavel', categoria: 'descartável da instituição' },
  { termo: 'copos descartaveis', categoria: 'descartável da instituição' },
  { termo: 'prato descartavel', categoria: 'descartável da instituição' },
  { termo: 'talher descartavel', categoria: 'descartável da instituição' },
  { termo: 'produto de limpeza', categoria: 'limpeza da instituição' },
  { termo: 'produtos de limpeza', categoria: 'limpeza da instituição' },
  { termo: 'detergente', categoria: 'limpeza da instituição' },
  { termo: 'desinfetante', categoria: 'limpeza da instituição' },
  { termo: 'agua sanitaria', categoria: 'limpeza da instituição' },
  { termo: 'esponja de limpeza', categoria: 'limpeza da instituição' },
  { termo: 'esponja de aco', categoria: 'limpeza da instituição' },
  { termo: 'flanela', categoria: 'limpeza da instituição' },
  { termo: 'saco de lixo', categoria: 'limpeza da instituição' },
  { termo: 'sacos de lixo', categoria: 'limpeza da instituição' },
  { termo: 'sabonete', categoria: 'higiene da instituição' },
  { termo: 'alcool gel', categoria: 'higiene da instituição' },
  { termo: 'algodao', categoria: 'higiene/uso comum' },
  { termo: 'giz para quadro', categoria: 'material do professor/instituição' },
  { termo: 'giz de quadro', categoria: 'material do professor/instituição' },
  { termo: 'caixa de giz branco', categoria: 'material do professor/instituição' },
  { termo: 'giz branco', categoria: 'material do professor/instituição' },
  { termo: 'caneta para quadro', categoria: 'material do professor/instituição' },
  { termo: 'caneta quadro branco', categoria: 'material do professor/instituição' },
  { termo: 'marcador de quadro', categoria: 'material do professor/instituição' },
  { termo: 'apagador', categoria: 'material do professor/instituição' },
  { termo: 'toner', categoria: 'escritório da instituição' },
  { termo: 'cartucho de tinta', categoria: 'escritório da instituição' },
  { termo: 'clipes', categoria: 'escritório da instituição' },
  { termo: 'grampeador', categoria: 'escritório da instituição' },
  { termo: 'fita adesiva larga', categoria: 'uso comum da instituição' },
  { termo: 'cola quente', categoria: 'uso comum da instituição' },
  { termo: 'bastao de cola quente', categoria: 'uso comum da instituição' },
  { termo: 'barbante', categoria: 'uso comum da instituição' },
  { termo: 'balao', categoria: 'uso comum da instituição' },
  { termo: 'baloes', categoria: 'uso comum da instituição' },
  { termo: 'carimbo', categoria: 'escritório da instituição' },
  { termo: 'estencil', categoria: 'uso comum da instituição' },
  { termo: 'cd virgem', categoria: 'uso comum da instituição' },
  { termo: 'dvd virgem', categoria: 'uso comum da instituição' },
];

export interface AlertaColetivo {
  coletivo: boolean;
  termo: string | null;
  categoria: string | null;
}

// Itens individuais clássicos que citam termo coletivo sem ser coletivo.
const EXCLUSOES_INDIVIDUAIS = [
  'giz de cera', 'esponja para pintura', 'esponja de pintura',
  'algodao para arte', 'algodao colorido',
];

/** Sinaliza item que PARECE de uso coletivo (Lei 12.886/2013). */
export function detectarColetivo(nome: string): AlertaColetivo {
  const n = ` ${normalizar(nome)} `;
  // Item individual clássico nunca é coletivo, mesmo citando o termo.
  if (EXCLUSOES_INDIVIDUAIS.some((e) => n.includes(` ${e} `) || n.includes(` ${e}`))) {
    return { coletivo: false, termo: null, categoria: null };
  }
  for (const { termo, categoria } of TERMOS_COLETIVOS) {
    if (n.includes(` ${termo} `) || n.includes(` ${termo}s `)) {
      return { coletivo: true, termo, categoria };
    }
  }
  return { coletivo: false, termo: null, categoria: null };
}

/**
 * Converte preço digitado pela família ("R$ 1.234,56", "12,90", "12.90",
 * "1.234", "25") em centavos inteiros. Retorna null se inválido.
 */
export function parsePreco(texto: string): number | null {
  if (typeof texto !== 'string') return null;
  const t = texto.trim().replace(/^r\$\s*/i, '').replace(/\s+/g, '');
  if (!t || t.length > 20) return null;
  if (/^-/.test(t)) return null;
  let centavos: number;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) {
    // 1.234 ou 1.234,56 — ponto é separador de milhar
    const [inteiro, dec = ''] = t.split(',');
    centavos = Number(inteiro.replace(/\./g, '')) * 100 + Number(dec.padEnd(2, '0') || '0');
  } else if (/^\d+(,\d{1,2})?$/.test(t)) {
    const [inteiro, dec = ''] = t.split(',');
    centavos = Number(inteiro) * 100 + Number(dec.padEnd(2, '0') || '0');
  } else if (/^\d+\.\d{1,2}$/.test(t)) {
    const [inteiro, dec] = t.split('.');
    centavos = Number(inteiro) * 100 + Number(dec.padEnd(2, '0'));
  } else {
    return null;
  }
  if (!Number.isSafeInteger(centavos) || centavos < 0 || centavos > LIMITES.precoCentavos) {
    return null;
  }
  return centavos;
}

export function formatarBRL(centavos: number): string {
  const sinal = centavos < 0 ? '-' : '';
  const abs = Math.abs(Math.trunc(centavos));
  const reais = Math.floor(abs / 100);
  const cent = abs % 100;
  const reaisFmt = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sinal}R$ ${reaisFmt},${String(cent).padStart(2, '0')}`;
}

/** Quantidade que ainda falta comprar (desconta reaproveitados). */
export function qtdComprar(item: Item): number {
  if (item.status === 'contestado') return 0;
  return Math.max(0, item.qtd - Math.max(0, item.reaproveitados));
}

export function menorPreco(item: Item): PrecoLoja | null {
  let melhor: PrecoLoja | null = null;
  for (const p of item.precos) {
    if (melhor === null || p.precoCentavos < melhor.precoCentavos) melhor = p;
  }
  return melhor;
}

/** Custo estimado do item pelo menor preço pesquisado (0 sem preço). */
export function custoItem(item: Item): number {
  const menor = menorPreco(item);
  if (!menor) return 0;
  return qtdComprar(item) * menor.precoCentavos;
}

export type AlertaItem = 'coletivo' | 'acima-do-teto' | 'sem-preco' | 'reaproveitado-total';

export function alertasItem(item: Item): AlertaItem[] {
  const alertas: AlertaItem[] = [];
  if (item.status !== 'contestado' && !item.manterMesmoColetivo && detectarColetivo(item.nome).coletivo) {
    alertas.push('coletivo');
  }
  if (item.status !== 'contestado' && item.qtd > 0 && item.reaproveitados >= item.qtd) {
    alertas.push('reaproveitado-total');
  }
  if (qtdComprar(item) > 0) {
    const menor = menorPreco(item);
    if (!menor) alertas.push('sem-preco');
    else if (item.tetoCentavos !== null && menor.precoCentavos > item.tetoCentavos) {
      alertas.push('acima-do-teto');
    }
  }
  return alertas;
}

export interface ResumoFilho {
  totalCentavos: number;
  totalCompradoCentavos: number;
  totalFaltaCentavos: number;
  itens: number;
  itensComprar: number;
  itensComprados: number;
  itensContestados: number;
  itensColetivosSinalizados: number;
  itensAcimaDoTeto: number;
  itensSemPreco: number;
  economiaReaproveitamentoCentavos: number;
  acimaDoOrcamento: boolean;
}

export function resumoFilho(filho: Filho): ResumoFilho {
  const r: ResumoFilho = {
    totalCentavos: 0,
    totalCompradoCentavos: 0,
    totalFaltaCentavos: 0,
    itens: filho.itens.length,
    itensComprar: 0,
    itensComprados: 0,
    itensContestados: 0,
    itensColetivosSinalizados: 0,
    itensAcimaDoTeto: 0,
    itensSemPreco: 0,
    economiaReaproveitamentoCentavos: 0,
    acimaDoOrcamento: false,
  };
  for (const item of filho.itens) {
    const custo = custoItem(item);
    r.totalCentavos += custo;
    if (item.status === 'comprado') {
      r.itensComprados += 1;
      r.totalCompradoCentavos += custo;
    } else if (item.status === 'contestado') {
      r.itensContestados += 1;
    } else if (qtdComprar(item) > 0) {
      r.itensComprar += 1;
      r.totalFaltaCentavos += custo;
    }
    const alertas = alertasItem(item);
    if (alertas.includes('coletivo')) r.itensColetivosSinalizados += 1;
    if (alertas.includes('acima-do-teto')) r.itensAcimaDoTeto += 1;
    if (alertas.includes('sem-preco')) r.itensSemPreco += 1;
    const menor = menorPreco(item);
    if (menor && item.status !== 'contestado') {
      r.economiaReaproveitamentoCentavos +=
        Math.min(item.reaproveitados, item.qtd) * menor.precoCentavos;
    }
  }
  r.acimaDoOrcamento =
    filho.orcamentoCentavos !== null && r.totalCentavos > filho.orcamentoCentavos;
  return r;
}

export interface ResumoGeral extends ResumoFilho {
  filhos: number;
}

export function resumoGeral(estado: Estado): ResumoGeral {
  const total: ResumoGeral = {
    ...resumoFilho({ id: '', nome: '', escola: '', serie: '', orcamentoCentavos: null, itens: [] }),
    filhos: estado.filhos.length,
  };
  for (const filho of estado.filhos) {
    const r = resumoFilho(filho);
    total.totalCentavos += r.totalCentavos;
    total.totalCompradoCentavos += r.totalCompradoCentavos;
    total.totalFaltaCentavos += r.totalFaltaCentavos;
    total.itens += r.itens;
    total.itensComprar += r.itensComprar;
    total.itensComprados += r.itensComprados;
    total.itensContestados += r.itensContestados;
    total.itensColetivosSinalizados += r.itensColetivosSinalizados;
    total.itensAcimaDoTeto += r.itensAcimaDoTeto;
    total.itensSemPreco += r.itensSemPreco;
    total.economiaReaproveitamentoCentavos += r.economiaReaproveitamentoCentavos;
    if (r.acimaDoOrcamento) total.acimaDoOrcamento = true;
  }
  return total;
}

export interface ComparacaoLoja {
  loja: string;
  /** Total comprando nesta loja tudo que ela precificou. */
  totalCentavos: number;
  itensPrecificados: number;
  itensFaltantes: number;
  /** true se a loja tem preço para todos os itens a comprar com preço. */
  completa: boolean;
}

/**
 * Compara lojas (todos os filhos): total por loja, cobertura e a cesta
 * dividida (menor preço de cada item). Preços são entrada manual.
 */
export function comparacaoLojas(estado: Estado): {
  lojas: ComparacaoLoja[];
  cestaDivididaCentavos: number;
  lojaCompletaMaisBarata: ComparacaoLoja | null;
  economiaCestaDivididaCentavos: number;
} {
  const itensComprar: Item[] = [];
  for (const filho of estado.filhos) {
    for (const item of filho.itens) {
      if (qtdComprar(item) > 0 && item.precos.length > 0) itensComprar.push(item);
    }
  }
  const porLoja = new Map<string, { total: number; cobertos: Set<string> }>();
  let cesta = 0;
  for (const item of itensComprar) {
    const menor = menorPreco(item);
    if (menor) cesta += qtdComprar(item) * menor.precoCentavos;
    // Uma loja pode aparecer repetida no item: vale o menor preço dela.
    const menorDaLoja = new Map<string, number>();
    for (const p of item.precos) {
      const chave = normalizar(p.loja) || `loja:${p.loja.trim().toLowerCase()}`;
      const atual = menorDaLoja.get(chave);
      if (atual === undefined || p.precoCentavos < atual) menorDaLoja.set(chave, p.precoCentavos);
    }
    for (const [chave, preco] of menorDaLoja) {
      const registro = porLoja.get(chave) ?? { total: 0, cobertos: new Set<string>() };
      registro.total += qtdComprar(item) * preco;
      registro.cobertos.add(item.id);
      porLoja.set(chave, registro);
    }
  }
  const lojas: ComparacaoLoja[] = [...porLoja.entries()]
    .map(([chave, r]) => ({
      loja:
        estado.filhos
          .flatMap((f) => f.itens)
          .flatMap((i) => i.precos)
          .find((p) => (normalizar(p.loja) || `loja:${p.loja.trim().toLowerCase()}`) === chave)?.loja ?? chave,
      totalCentavos: r.total,
      itensPrecificados: r.cobertos.size,
      itensFaltantes: itensComprar.length - r.cobertos.size,
      completa: r.cobertos.size === itensComprar.length && itensComprar.length > 0,
    }))
    .sort((a, b) => a.totalCentavos - b.totalCentavos);
  const completas = lojas.filter((l) => l.completa);
  const maisBarata = completas.length > 0 ? completas[0] : null;
  return {
    lojas,
    cestaDivididaCentavos: cesta,
    lojaCompletaMaisBarata: maisBarata,
    economiaCestaDivididaCentavos: maisBarata ? Math.max(0, maisBarata.totalCentavos - cesta) : 0,
  };
}

export interface ItemImportado {
  nome: string;
  qtd: number;
}

/**
 * Importa lista colada da escola (texto livre), uma linha por item:
 * "2x caderno pautado", "- 4 lápis HB", "cola branca - 2", "tesoura".
 * Linhas vazias e cabeçalhos óbvios são ignorados. Nunca executa nada:
 * é só texto, com limites de tamanho/quantidade.
 */
export function parseListaTexto(texto: string): ItemImportado[] {
  if (typeof texto !== 'string') return [];
  const itens: ItemImportado[] = [];
  for (const linhaBruta of texto.slice(0, 200_000).split(/\r?\n/)) {
    if (itens.length >= LIMITES.itensPorFilho) break;
    let linha = linhaBruta.trim().replace(/^[-•*·]\s*/, '').replace(/^\d+[.)]\s*/, '');
    if (!linha || linha.length < 2) continue;
    if (/^(lista|material escolar|ano letivo|turma|escola)\b/i.test(linha) && linha.length < 60 && !/\d/.test(linha)) {
      continue;
    }
    let qtd = 1;
    const prefixo = linha.match(/^(\d{1,3})\s*(?:x|un\.?|unidades?|pçs?|pcs?)?\s*[-–—:]?\s+(.+)$/i);
    const sufixo = linha.match(/^(.+?)\s*[-–—:]\s*(\d{1,3})\s*(?:x|un\.?|unidades?)?$/i);
    if (prefixo && /^(folhas?|paginas?|p[aá]gs?|kg|ml|cm|mm|g|l)(?=\s|$)/i.test(prefixo[2])) {
      // "96 folhas caderno" é especificação do caderno, não 96 cadernos.
      // (?=\s|$) e não \b: \b é ASCII e casava o "l" de "lápis" (auditoria 13/12).
      qtd = 1;
    } else if (prefixo) {
      qtd = Number(prefixo[1]);
      linha = prefixo[2].trim();
    } else if (sufixo) {
      linha = sufixo[1].trim();
      qtd = Number(sufixo[2]);
    }
    linha = linha.replace(/[;.]+$/, '').trim();
    if (linha.length < 2) continue;
    itens.push({
      nome: linha.slice(0, LIMITES.nome),
      qtd: Math.min(Math.max(1, qtd || 1), LIMITES.qtd),
    });
  }
  return itens;
}

/** Escapa célula CSV e neutraliza injeção de fórmula (=, +, -, @). */
export function celulaCSV(valor: string): string {
  let v = String(valor ?? '');
  if (/^[=+\-@\t\r|]/.test(v.trimStart())) v = `'${v}`;
  if (/[";\n\r]/.test(v)) v = `"${v.replace(/"/g, '""')}"`;
  return v;
}

export function exportarCSV(estado: Estado): string {
  const linhas = [
    'Filho;Escola;Série;Item;Qtd pedida;Reaproveitados;Qtd comprar;Status;Alerta uso coletivo (Lei 12.886/2013);Teto unitário (R$);Menor preço (R$);Loja do menor preço;Custo estimado (R$)',
  ];
  const dec = (c: number | null) => (c === null ? '' : (c / 100).toFixed(2).replace('.', ','));
  for (const filho of estado.filhos) {
    for (const item of filho.itens) {
      const menor = menorPreco(item);
      linhas.push(
        [
          filho.nome,
          filho.escola,
          filho.serie,
          item.nome,
          String(item.qtd),
          String(item.reaproveitados),
          String(qtdComprar(item)),
          item.status,
          detectarColetivo(item.nome).coletivo && !item.manterMesmoColetivo ? 'sinalizado' : '',
          dec(item.tetoCentavos),
          dec(menor ? menor.precoCentavos : null),
          menor ? menor.loja : '',
          dec(custoItem(item)),
        ]
          .map(celulaCSV)
          .join(';'),
      );
    }
  }
  return linhas.join('\r\n') + '\r\n';
}

/** Texto-resumo para colar no WhatsApp da família / levar à papelaria. */
export function resumoTexto(estado: Estado): string {
  const linhas: string[] = ['Material Certo — lista de material escolar 2027'];
  for (const filho of estado.filhos) {
    const r = resumoFilho(filho);
    linhas.push('', `${filho.nome} (${filho.serie} — ${filho.escola}): ${formatarBRL(r.totalCentavos)}`);
    for (const item of filho.itens) {
      if (item.status === 'contestado') {
        linhas.push(`  [riscado/contestado] ${item.nome}`);
      } else if (qtdComprar(item) > 0) {
        const menor = menorPreco(item);
        linhas.push(
          `  ${qtdComprar(item)}x ${item.nome}${menor ? ` — ${formatarBRL(menor.precoCentavos)} (${menor.loja})` : ' — sem preço pesquisado'}`,
        );
      } else {
        linhas.push(`  [reaproveitado] ${item.nome}`);
      }
    }
  }
  const geral = resumoGeral(estado);
  linhas.push('', `Total geral estimado: ${formatarBRL(geral.totalCentavos)} (preços pesquisados pela família)`);
  return linhas.join('\n');
}

let contadorId = 0;
export function novoId(prefixo = 'id'): string {
  contadorId += 1;
  const aleatorio =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefixo}-${aleatorio}-${contadorId}`;
}
