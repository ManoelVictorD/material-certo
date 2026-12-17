import { useEffect, useMemo, useRef, useState } from 'react';
import {
  alertasItem,
  comparacaoLojas,
  custoItem,
  detectarColetivo,
  exportarCSV,
  formatarBRL,
  LIMITES,
  menorPreco,
  novoId,
  parseListaTexto,
  parsePreco,
  qtdComprar,
  resumoFilho,
  resumoGeral,
  resumoTexto,
  type Estado,
  type Filho,
  type Item,
  type StatusItem,
} from './lib/core';
import { estadoDemo } from './lib/demo';
import { estadoSchema, importarJSON } from './lib/validate';

declare global {
  interface Window {
    materialCerto?: {
      carregarEstado: () => Promise<unknown>;
      salvarEstado: (estado: unknown) => Promise<boolean>;
      infoApp: () => Promise<{ version: string; platform: string }>;
    };
  }
}

const CHAVE_LOCAL = 'material-certo-estado-v1';
const URL_LEI = 'https://www.lexml.gov.br/urn/urn:lex:br:federal:lei:2013-11-26;12886';

function baixar(nome: string, conteudo: string, tipo: string) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  const [estado, setEstado] = useState<Estado>(() => estadoDemo());
  const [carregado, setCarregado] = useState(false);
  const [filhoAtivo, setFilhoAtivo] = useState<string>('');
  const [aviso, setAviso] = useState('');
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [novoFilho, setNovoFilho] = useState({ nome: '', escola: '', serie: '2027' });
  const [novoItem, setNovoItem] = useState({ nome: '', qtd: '1', teto: '' });
  const [listaColada, setListaColada] = useState('');
  const arquivoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let vivo = true;
    async function carregar() {
      try {
        if (window.materialCerto) {
          const bruto = await window.materialCerto.carregarEstado();
          const parsed = estadoSchema.safeParse(bruto);
          // Estado salvo vazio (filhos: []) é válido: demo só quando
          // não há nada salvo — apagar todos não ressuscita a demo.
          if (vivo && parsed.success) setEstado(parsed.data);
        } else {
          // Web NÃO persiste dado real: o localStorage da origem do
          // GitHub Pages é compartilhado com todos os sites da conta.
          // Apaga a chave legada de versões anteriores e segue só em
          // memória (exportar/importar JSON continuam disponíveis).
          try { localStorage.removeItem(CHAVE_LOCAL); } catch { /* sem storage */ }
        }
      } catch {
        // estado corrompido: mantém a demonstração, sem quebrar a tela
      }
      if (vivo) setCarregado(true);
    }
    void carregar();
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    if (!carregado) return;
    if (window.materialCerto) {
      // M4: retorno tratado — falha ao salvar avisa, nunca em silêncio.
      void window.materialCerto.salvarEstado(estado).then((ok) => {
        if (!ok) setErro('Erro ao salvar nesta máquina. Exporte o JSON para não perder os dados e tente de novo.');
      }).catch(() => setErro('Erro ao salvar nesta máquina. Exporte o JSON para não perder os dados e tente de novo.'));
    }
    // Na web nada é gravado (ver carregamento): estado só em memória.
  }, [estado, carregado]);

  const filho = estado.filhos.find((f) => f.id === filhoAtivo) ?? estado.filhos[0];
  const geral = useMemo(() => resumoGeral(estado), [estado]);
  const comparacao = useMemo(() => comparacaoLojas(estado), [estado]);

  function atualizarFilho(id: string, fn: (f: Filho) => Filho) {
    setEstado((e) => ({ ...e, filhos: e.filhos.map((f) => (f.id === id ? fn(f) : f)) }));
  }
  function atualizarItem(filhoId: string, itemId: string, fn: (i: Item) => Item) {
    atualizarFilho(filhoId, (f) => ({ ...f, itens: f.itens.map((i) => (i.id === itemId ? fn(i) : i)) }));
  }

  function adicionarFilho() {
    if (estado.filhos.length >= LIMITES.filhos) {
      setAviso(`Limite de ${LIMITES.filhos} filhos atingido.`);
      return;
    }
    if (!novoFilho.nome.trim()) {
      setAviso('Informe o nome ou apelido do filho.');
      return;
    }
    const f: Filho = {
      id: novoId('filho'),
      nome: novoFilho.nome.trim(),
      escola: novoFilho.escola.trim(),
      serie: novoFilho.serie.trim(),
      orcamentoCentavos: null,
      itens: [],
    };
    setEstado((e) => ({ ...e, filhos: [...e.filhos, f] }));
    setFilhoAtivo(f.id);
    setNovoFilho({ nome: '', escola: '', serie: '2027' });
    setAviso(`Filho ${f.nome} adicionado. Agora cole a lista da escola ou adicione itens.`);
  }

  function adicionarItem() {
    if (filho && filho.itens.length >= LIMITES.itensPorFilho) {
      setAviso(`Limite de ${LIMITES.itensPorFilho} itens por filho atingido.`);
      return;
    }
    if (!filho || !novoItem.nome.trim()) {
      setAviso('Informe o nome do item.');
      return;
    }
    const teto = novoItem.teto.trim() ? parsePreco(novoItem.teto) : null;
    if (novoItem.teto.trim() && teto === null) {
      setAviso('Teto inválido. Use por exemplo 18,00.');
      return;
    }
    const item: Item = {
      id: novoId('item'),
      nome: novoItem.nome.trim(),
      qtd: Math.min(999, Math.max(1, Number(novoItem.qtd) || 1)),
      reaproveitados: 0,
      tetoCentavos: teto,
      status: 'comprar',
      precos: [],
      manterMesmoColetivo: false,
    };
    atualizarFilho(filho.id, (f) => ({ ...f, itens: [...f.itens, item] }));
    setNovoItem({ nome: '', qtd: '1', teto: '' });
    setAviso(
      detectarColetivo(item.nome).coletivo
        ? 'Item adicionado — atenção: ele parece material de uso coletivo (Lei 12.886/2013).'
        : 'Item adicionado.',
    );
  }

  function importarLista() {
    if (!filho) return;
    const importados = parseListaTexto(listaColada);
    if (importados.length === 0) {
      setAviso('Nenhum item reconhecido no texto colado. Cole uma linha por item.');
      return;
    }
    const itens: Item[] = importados.map((i) => ({
      id: novoId('item'),
      nome: i.nome,
      qtd: i.qtd,
      reaproveitados: 0,
      tetoCentavos: null,
      status: 'comprar',
      precos: [],
      manterMesmoColetivo: false,
    }));
    const espaco = Math.max(0, LIMITES.itensPorFilho - filho.itens.length);
    const aceitos = itens.slice(0, espaco);
    atualizarFilho(filho.id, (f) => ({ ...f, itens: [...f.itens, ...aceitos] }));
    setListaColada('');
    const coletivos = aceitos.filter((i) => detectarColetivo(i.nome).coletivo).length;
    setAviso(
      `${aceitos.length} item(ns) importado(s) para ${filho.nome}` +
        (coletivos > 0 ? ` — ${coletivos} sinalizado(s) como possível uso coletivo.` : '.'),
    );
  }

  async function importarArquivo(arquivo: File) {
    const texto = await arquivo.text();
    const importado = importarJSON(texto);
    if (!importado) {
      setErro('Erro de importação: arquivo inválido — esperado o JSON exportado pelo Material Certo. Confira o arquivo e tente de novo.');
      return;
    }
    if (!window.confirm('Importar substitui TODOS os dados atuais. Exporte o JSON antes se quiser guardar. Continuar?')) return;
    setEstado(importado);
    setFilhoAtivo(importado.filhos[0]?.id ?? '');
    setAviso('Dados importados do arquivo (tudo continua só nesta máquina).');
  }

  const itensVisiveis = filho
    ? filho.itens.filter((i) => i.nome.toLowerCase().includes(busca.trim().toLowerCase()))
    : [];
  const resumo = filho ? resumoFilho(filho) : null;

  return (
    <div className="pagina">
      <header className="topo nao-imprimir">
        <div className="marca" aria-hidden="true">✎</div>
        <div>
          <h1>Material Certo</h1>
          <p>
            Lista de material escolar <strong>2027</strong> por filho — teto de preço por item,
            reaproveitamento do ano anterior, comparação entre lojas e alerta de material de uso
            coletivo. <strong>Tudo local:</strong> dado de criança nunca sai desta máquina.
          </p>
        </div>
      </header>

      <section className="lei nao-imprimir" aria-label="Lei do material de uso coletivo">
        <strong>Lei nº 12.886, de 26 de novembro de 2013</strong> — é nula a cláusula que obrigue a
        família a pagar adicional ou fornecer <em>material escolar de uso coletivo</em> (o custo já
        deve estar na anuidade/semestralidade). O app sinaliza itens que parecem de uso coletivo
        para você riscar/contestar — a decisão final é sua e, em dúvida, do Procon.{' '}
        <a href={URL_LEI} target="_blank" rel="noreferrer">Texto da lei (LexML)</a>
      </section>

      <section className="cartoes nao-imprimir" aria-label="Resumo geral">
        <div className="cartao destaque">
          <span>Total geral estimado</span>
          <strong>{formatarBRL(geral.totalCentavos)}</strong>
          <small>{geral.filhos} filho(s) · falta comprar {formatarBRL(geral.totalFaltaCentavos)}</small>
        </div>
        <div className="cartao">
          <span>Já comprado</span>
          <strong>{formatarBRL(geral.totalCompradoCentavos)}</strong>
          <small>{geral.itensComprados} item(ns) comprado(s)</small>
        </div>
        <div className="cartao alerta">
          <span>Possível uso coletivo</span>
          <strong>{geral.itensColetivosSinalizados}</strong>
          <small>item(ns) sinalizado(s) — riscar/contestar</small>
        </div>
        <div className="cartao">
          <span>Economia reaproveitando</span>
          <strong>{formatarBRL(geral.economiaReaproveitamentoCentavos)}</strong>
          <small>material do ano anterior reutilizado</small>
        </div>
        <div className="cartao">
          <span>Acima do teto / sem preço</span>
          <strong>{geral.itensAcimaDoTeto} / {geral.itensSemPreco}</strong>
          <small>menor preço acima do teto · ainda sem pesquisa</small>
        </div>
      </section>

      {!carregado && (
        <p className="aviso nao-imprimir" role="status" aria-live="polite">Carregando sua lista salva nesta máquina…</p>
      )}
      {erro && (
        <p className="aviso nao-imprimir" role="alert">{erro} <button type="button" onClick={() => setErro('')}>Entendi</button></p>
      )}
      {aviso && <p className="aviso nao-imprimir" role="status">{aviso}</p>}

      <nav className="abas nao-imprimir" aria-label="Filhos">
        {estado.filhos.map((f) => (
          <button
            key={f.id}
            type="button"
            className={filho && f.id === filho.id ? 'aba ativa' : 'aba'}
            onClick={() => setFilhoAtivo(f.id)}
          >
            {f.nome} · {formatarBRL(resumoFilho(f).totalCentavos)}
          </button>
        ))}
      </nav>

      <section className="painel nao-imprimir" aria-label="Adicionar filho">
        <h2>Adicionar filho / escola</h2>
        <div className="linha-form">
          <label>Nome ou apelido<input value={novoFilho.nome} onChange={(e) => setNovoFilho({ ...novoFilho, nome: e.target.value })} placeholder="Ex.: Maria" /></label>
          <label>Escola<input value={novoFilho.escola} onChange={(e) => setNovoFilho({ ...novoFilho, escola: e.target.value })} placeholder="Ex.: Escola Municipal…" /></label>
          <label>Série / ano<input value={novoFilho.serie} onChange={(e) => setNovoFilho({ ...novoFilho, serie: e.target.value })} /></label>
          <button type="button" className="primario" onClick={adicionarFilho}>Adicionar filho</button>
        </div>
      </section>

      {filho && resumo && (
        <main>
          <section className="painel">
            <div className="cabecalho-filho">
              <div>
                <h2>{filho.nome}</h2>
                <p>{filho.serie} — {filho.escola || 'escola não informada'}</p>
              </div>
              <div className="total-filho">
                <span>Total deste filho</span>
                <strong>{formatarBRL(resumo.totalCentavos)}</strong>
                {filho.orcamentoCentavos !== null && (
                  <small className={resumo.acimaDoOrcamento ? 'erro' : ''}>
                    orçamento {formatarBRL(filho.orcamentoCentavos)}
                    {resumo.acimaDoOrcamento ? ' — acima do orçamento!' : ''}
                  </small>
                )}
              </div>
            </div>
            <div className="linha-form nao-imprimir">
              <label>
                Orçamento deste filho (R$)
                <input
                  key={filho.id}
                  defaultValue={filho.orcamentoCentavos !== null ? (filho.orcamentoCentavos / 100).toFixed(2).replace('.', ',') : ''}
                  placeholder="Ex.: 450,00"
                  onBlur={(e) => {
                    const v = e.target.value.trim() ? parsePreco(e.target.value) : null;
                    if (e.target.value.trim() && v === null) { setAviso('Orçamento inválido.'); return; }
                    atualizarFilho(filho.id, (f) => ({ ...f, orcamentoCentavos: v }));
                  }}
                />
              </label>
              <label>Buscar item<input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Filtrar…" /></label>
              <button
                type="button"
                className="perigo"
                onClick={() => {
                  if (!window.confirm(`Remover ${filho.nome} e toda a lista dele desta máquina?`)) return;
                  setEstado((e) => ({ ...e, filhos: e.filhos.filter((f) => f.id !== filho.id) }));
                  setFilhoAtivo('');
                  setAviso(`Filho ${filho.nome} removido desta máquina.`);
                }}
              >
                Remover filho
              </button>
            </div>
          </section>

          <section className="painel nao-imprimir" aria-label="Adicionar item">
            <h2>Adicionar item</h2>
            <div className="linha-form">
              <label className="cresce">Item<input maxLength={LIMITES.nome} value={novoItem.nome} onChange={(e) => setNovoItem({ ...novoItem, nome: e.target.value })} placeholder="Ex.: Caderno pautado 96 folhas" /></label>
              <label>Qtd<input type="number" min="1" max="999" value={novoItem.qtd} onChange={(e) => setNovoItem({ ...novoItem, qtd: e.target.value })} /></label>
              <label>Teto unitário (R$)<input value={novoItem.teto} onChange={(e) => setNovoItem({ ...novoItem, teto: e.target.value })} placeholder="Ex.: 18,00" /></label>
              <button type="button" className="primario" onClick={adicionarItem}>Adicionar item</button>
            </div>
            <label className="bloco">
              Ou cole a lista da escola (uma linha por item — ex.: “2x caderno”, “cola branca - 2”)
              <textarea
                rows={4}
                value={listaColada}
                onChange={(e) => setListaColada(e.target.value)}
                placeholder={'2x caderno pautado\n4 lápis HB\npapel higiênico - 2'}
              />
            </label>
            <button type="button" onClick={importarLista}>Importar lista colada</button>
          </section>

          <section className="painel" aria-label="Itens da lista">
            <h2>Lista de {filho.nome} ({itensVisiveis.length} item(ns))</h2>
            {itensVisiveis.length === 0 && <p>Nenhum item ainda. Adicione acima ou cole a lista da escola.</p>}
            <div className="itens">
              {itensVisiveis.map((item) => (
                <CartaoItem
                  key={item.id}
                  item={item}
                  onChange={(fn) => atualizarItem(filho.id, item.id, fn)}
                  onRemove={() =>
                    atualizarFilho(filho.id, (f) => ({ ...f, itens: f.itens.filter((i) => i.id !== item.id) }))
                  }
                  onAviso={setAviso}
                />
              ))}
            </div>
          </section>
        </main>
      )}

      <section className="painel" aria-label="Comparação entre lojas">
        <h2>Comparação entre lojas (preços digitados por você)</h2>
        {comparacao.lojas.length === 0 ? (
          <p>Pesquise e cadastre o preço do mesmo item em duas ou mais lojas para comparar. Na demonstração, os preços são <strong>exemplos rotulados</strong>, não preços reais.</p>
        ) : (
          <>
            <div className="tabela-wrap" tabIndex={0} role="region" aria-label="Tabela de comparação entre lojas (role para ver todas as colunas)">
            <table className="tabela">
              <thead>
                <tr><th>Loja</th><th>Total nesta loja</th><th>Itens precificados</th><th>Faltam</th></tr>
              </thead>
              <tbody>
                {comparacao.lojas.map((l) => (
                  <tr key={l.loja} className={comparacao.lojaCompletaMaisBarata?.loja === l.loja ? 'melhor' : ''}>
                    <td>{l.loja}{comparacao.lojaCompletaMaisBarata?.loja === l.loja ? ' ★ completa mais barata' : ''}</td>
                    <td>{formatarBRL(l.totalCentavos)}</td>
                    <td>{l.itensPrecificados}</td>
                    <td>{l.itensFaltantes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            <p>
              Cesta dividida (menor preço de cada item, onde estiver):{' '}
              <strong>{formatarBRL(comparacao.cestaDivididaCentavos)}</strong>
              {comparacao.lojaCompletaMaisBarata && (
                <> — economia de <strong>{formatarBRL(comparacao.economiaCestaDivididaCentavos)}</strong> vs. comprar tudo na loja completa mais barata ({comparacao.lojaCompletaMaisBarata.loja}).</>
              )}
            </p>
          </>
        )}
      </section>

      <section className="painel nao-imprimir" aria-label="Exportar e imprimir">
        <h2>Exportar / imprimir</h2>
        <div className="botoes">
          <button type="button" className="primario" onClick={() => window.print()}>Imprimir lista</button>
          <button type="button" onClick={() => baixar('material-certo.csv', exportarCSV(estado), 'text/csv;charset=utf-8')}>Exportar CSV (Excel)</button>
          <button type="button" onClick={() => baixar('material-certo.json', JSON.stringify(estado, null, 2), 'application/json')}>Exportar JSON (backup)</button>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(resumoTexto(estado));
                setAviso('Resumo copiado — cole onde quiser (WhatsApp da família, notas…).');
              } catch {
                setAviso('Não foi possível copiar automaticamente neste navegador.');
              }
            }}
          >
            Copiar resumo em texto
          </button>
          <button type="button" onClick={() => arquivoRef.current?.click()}>Importar JSON</button>
          <input
            ref={arquivoRef}
            type="file"
            accept="application/json,.json"
            hidden
            aria-label="Importar arquivo JSON"
            onChange={(e) => {
              const arquivo = e.target.files?.[0];
              if (arquivo) void importarArquivo(arquivo);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => {
              if (!window.confirm('Restaurar a demonstração apaga os dados reais desta máquina. Continuar?')) return;
              setEstado(estadoDemo());
              setFilhoAtivo('');
              setAviso('Demonstração restaurada (família e preços de exemplo).');
            }}
          >
            Restaurar demonstração
          </button>
        </div>
        <p className="nota">
          Privacidade: sem conta, sem nuvem, sem analytics. No desktop os dados ficam num arquivo
          local; na web nada fica salvo no navegador (exporte o JSON ou use o app desktop).
          Preços são sempre entrada sua —
          os da demonstração são exemplos rotulados.
        </p>
      </section>

      <footer className="rodape">
        Material Certo — feito para a família brasileira não pagar material de uso coletivo nem
        estourar o orçamento da volta às aulas. Lei nº 12.886/2013 (26/11/2013).
      </footer>
    </div>
  );
}

function CartaoItem({
  item,
  onChange,
  onRemove,
  onAviso,
}: {
  item: Item;
  onChange: (fn: (i: Item) => Item) => void;
  onRemove: () => void;
  onAviso: (msg: string) => void;
}) {
  const [loja, setLoja] = useState('');
  const [preco, setPreco] = useState('');
  const alertas = alertasItem(item);
  const coletivo = detectarColetivo(item.nome);
  const menor = menorPreco(item);
  const riscado = item.status === 'contestado';

  function adicionarPreco() {
    const centavos = parsePreco(preco);
    if (!loja.trim() || centavos === null) {
      onAviso('Informe a loja e um preço válido (ex.: 16,90).');
      return;
    }
    onChange((i) => ({
      ...i,
      precos: [...i.precos.filter((p) => p.loja.toLowerCase() !== loja.trim().toLowerCase()), { loja: loja.trim(), precoCentavos: centavos }],
    }));
    setPreco('');
    onAviso(`Preço de ${item.nome} em ${loja.trim()} registrado: ${formatarBRL(centavos)}.`);
  }

  return (
    <article className={`item${riscado ? ' riscado' : ''}${alertas.includes('coletivo') ? ' coletivo' : ''}`}>
      <div className="item-topo">
        <h3>{item.nome}</h3>
        <strong>{formatarBRL(custoItem(item))}</strong>
      </div>
      <div className="selos">
        {alertas.includes('coletivo') && (
          <span className="selo lei-selo">⚠ possível uso coletivo ({coletivo.categoria}) — Lei 12.886/2013</span>
        )}
        {alertas.includes('acima-do-teto') && item.tetoCentavos !== null && (
          <span className="selo teto">acima do teto de {formatarBRL(item.tetoCentavos)}</span>
        )}
        {alertas.includes('sem-preco') && <span className="selo">sem preço pesquisado</span>}
        {alertas.includes('reaproveitado-total') && <span className="selo ok">reaproveitado do ano anterior — não comprar</span>}
        {riscado && <span className="selo ok">riscado/contestado — fora do total</span>}
        {item.status === 'comprado' && <span className="selo ok">comprado</span>}
      </div>
      <p className="item-detalhe">
        Pedido: {item.qtd} · reaproveitados: {item.reaproveitados} · a comprar: {qtdComprar(item)}
        {menor && <> · menor preço: {formatarBRL(menor.precoCentavos)} ({menor.loja})</>}
        {item.tetoCentavos !== null && <> · teto: {formatarBRL(item.tetoCentavos)}</>}
      </p>

      <div className="linha-form nao-imprimir">
        <label>
          Status
          <select
            value={item.status}
            onChange={(e) => onChange((i) => ({ ...i, status: e.target.value as StatusItem }))}
            aria-label={`Status de ${item.nome}`}
          >
            <option value="comprar">A comprar</option>
            <option value="comprado">Comprado</option>
            <option value="contestado">Riscado / contestado</option>
          </select>
        </label>
        <label>
          Qtd pedida
          <input type="number" min="0" max="999" value={item.qtd}
            onChange={(e) => onChange((i) => ({ ...i, qtd: Math.min(999, Math.max(0, Number(e.target.value) || 0)) }))} />
        </label>
        <label>
          Reaproveitados
          <input type="number" min="0" max="999" value={item.reaproveitados}
            onChange={(e) => onChange((i) => ({ ...i, reaproveitados: Math.min(999, Math.max(0, Number(e.target.value) || 0)) }))} />
        </label>
        <label>
          Teto unitário (R$)
          <input
            key={`${item.id}-${item.tetoCentavos ?? ''}`}
            defaultValue={item.tetoCentavos !== null ? (item.tetoCentavos / 100).toFixed(2).replace('.', ',') : ''}
            placeholder="sem teto"
            onBlur={(e) => {
              const v = e.target.value.trim() ? parsePreco(e.target.value) : null;
              if (e.target.value.trim() && v === null) { onAviso('Teto inválido. Use por exemplo 18,00.'); return; }
              onChange((i) => ({ ...i, tetoCentavos: v }));
            }}
          />
        </label>
      </div>

      {item.precos.length > 0 && (
        <ul className="precos">
          {[...item.precos].sort((a, b) => a.precoCentavos - b.precoCentavos).map((p) => (
            <li key={p.loja}>
              {p.loja}: <strong>{formatarBRL(p.precoCentavos)}</strong>
              {menor && p.loja === menor.loja && p.precoCentavos === menor.precoCentavos ? ' ★ menor' : ''}
              <button type="button" className="mini nao-imprimir" aria-label={`Remover preço de ${p.loja}`}
                onClick={() => onChange((i) => ({ ...i, precos: i.precos.filter((x) => x.loja !== p.loja) }))}>
                remover
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="linha-form nao-imprimir">
        <label>Loja<input value={loja} onChange={(e) => setLoja(e.target.value)} placeholder="Ex.: Papelaria do Centro" /></label>
        <label>Preço (R$)<input value={preco} onChange={(e) => setPreco(e.target.value)} placeholder="Ex.: 16,90" /></label>
        <button type="button" onClick={adicionarPreco}>Adicionar preço</button>
        {alertas.includes('coletivo') && (
          <>
            <button type="button" className="primario"
              onClick={() => { onChange((i) => ({ ...i, status: 'contestado' })); onAviso(`${item.nome} riscado/contestado — fora do total. Guarde a lista da escola como prova.`); }}>
              Riscar / contestar
            </button>
            <button type="button"
              onClick={() => { onChange((i) => ({ ...i, manterMesmoColetivo: true })); onAviso('Item mantido por decisão sua; o alerta foi silenciado só para ele.'); }}>
              Manter mesmo assim
            </button>
          </>
        )}
        <button type="button" className="perigo" onClick={onRemove}>Excluir item</button>
      </div>
    </article>
  );
}
