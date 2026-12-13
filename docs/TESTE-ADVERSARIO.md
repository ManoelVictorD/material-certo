# Teste adversário — Material Certo

Casos exercitados nos testes automatizados (unidade + fuzz + interface):

| # | Ataque/entrada hostil | Resultado esperado |
|---|---|---|
| 1 | Lista colada com 10 mil linhas / linhas gigantes | Limite de itens (300) e nome (120), sem travar |
| 2 | Preço `99999999,00`, negativo, texto | Recusado (`null`), sem overflow |
| 3 | JSON importado com qtd/preço fora do limite | Recusado pelo schema, estado atual preservado |
| 4 | Item chamado `=2+2` exportado em CSV | Célula neutralizada com `'` (sem fórmula) |
| 5 | Nome de item com HTML/script | React escapa; CSP `connect-src 'none'` |
| 6 | Loja repetida com preços diferentes | Vale o menor preço da loja, sem duplicar total |
| 7 | Reaproveitados > quantidade pedida | A comprar = 0, nunca negativo |
| 8 | Item coletivo mantido pela família | Alerta silencia só naquele item |
| 9 | Estado local corrompido | Cai para demonstração, tela não quebra |
| 10 | Fuzz em parse de preço/lista/JSON | Nunca lança exceção; invariantes de total valem |
