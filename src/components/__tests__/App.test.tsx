import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';

describe('App (demonstração)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('mostra a lei, o total geral e os filhos de exemplo', async () => {
    render(<App />);
    expect(await screen.findByText(/Lei nº 12\.886, de 26 de novembro de 2013/)).toBeTruthy();
    expect(screen.getByText('Total geral estimado')).toBeTruthy();
    expect(screen.getAllByText(/Alice \(exemplo\)/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/possível uso coletivo/i).length).toBeGreaterThan(0);
  });

  it('riscar item coletivo tira do total e marca contestado', async () => {
    render(<App />);
    const botoes = await screen.findAllByRole('button', { name: 'Riscar / contestar' });
    expect(botoes.length).toBeGreaterThan(0);
    fireEvent.click(botoes[0]);
    expect((await screen.findAllByText(/riscado\/contestado,  fora do total/)).length).toBeGreaterThan(0);
  });

  it('importa lista colada e sinaliza coletivo', async () => {
    render(<App />);
    const area = await screen.findByPlaceholderText(/2x caderno pautado/);
    fireEvent.change(area, { target: { value: '3x caderno quadriculado\npapel toalha - 2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar lista colada' }));
    expect(await screen.findByText(/2 item\(ns\) importado\(s\)/)).toBeTruthy();
    expect(screen.getByText('caderno quadriculado')).toBeTruthy();
  });

  it('adiciona filho e item com teto', async () => {
    render(<App />);
    fireEvent.change(await screen.findByPlaceholderText('Ex.: Maria'), { target: { value: 'Clara' } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar filho' }));
    expect(await screen.findByText(/Filho Clara adicionado/)).toBeTruthy();
    fireEvent.change(screen.getByPlaceholderText(/Caderno pautado 96 folhas/), {
      target: { value: 'Apontador com depósito' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar item' }));
    expect(await screen.findByText('Apontador com depósito')).toBeTruthy();
  });

  it('comparação entre lojas aparece com exemplos rotulados', async () => {
    render(<App />);
    expect(await screen.findByText(/Comparação entre lojas/)).toBeTruthy();
    expect(screen.getAllByText(/Papelaria Exemplo A/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Cesta dividida/)).toBeTruthy();
  });
});
