/**
 * Estados de UI (A95/F75, fechamento 17/12/2026): carregando (loading da
 * lista salva com role=status), vazio (empty: busca sem item, com próxima
 * ação) e erro (error de importação com role=alert e recuperação).
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../../App';

describe('estados de UI', () => {
  it('carregando: anuncia loading ao abrir', async () => {
    let liberar: (v: unknown) => void = () => undefined;
    window.materialCerto = {
      carregarEstado: () => new Promise((resolve) => { liberar = resolve; }),
      salvarEstado: async () => true,
      infoApp: async () => ({ version: 'teste', platform: 'teste' }),
    };
    render(<App />);
    expect(screen.getByText(/Carregando sua lista salva/)).toBeTruthy();
    liberar(null);
    expect(await screen.findByText('Total geral estimado')).toBeTruthy();
    delete window.materialCerto;
  });

  it('vazio: busca sem resultado mostra estado vazio', async () => {
    render(<App />);
    const busca = await screen.findByPlaceholderText('Filtrar…');
    fireEvent.change(busca, { target: { value: 'item-que-nao-existe-xyz' } });
    expect(await screen.findByText(/Nenhum item ainda/)).toBeTruthy();
  });

  it('erro: importar arquivo inválido mostra role=alert', async () => {
    const { container } = render(<App />);
    await screen.findByText('Total geral estimado');
    const input = container.querySelector('input[type="file"]');
    if (!input) throw new Error('input de importação não encontrado');
    const arquivo = new File(['isto não é json'], 'dados.json', { type: 'application/json' });
    Object.defineProperty(arquivo, 'text', { value: async () => 'isto não é json' });
    fireEvent.change(input, { target: { files: [arquivo] } });
    const alerta = await screen.findByRole('alert');
    expect(alerta.textContent).toContain('Erro de importação');
  });
});
