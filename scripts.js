/* ==========================================================
   Volt Store — scripts.js
   Simuladores de compra, parcelamento e planejamento,
   além das funcionalidades de interação com o DOM.
   Nenhum resultado usa alert, document.write ou console.log.
   ========================================================== */
'use strict';

/* ---------- Regras fictícias da loja ---------- */
const FRETE_PADRAO = 18;
const FRETE_EXPRESSO = 35;
const LIMITE_FRETE_GRATIS = 200;   // subtotal mínimo para frete grátis
const CUPOM_FRETE = 'FRETE';
const QUANTIDADE_MAXIMA = 100;
const VALOR_MAXIMO = 1000000;
const LIMITE_MESES = 600;          // evita repetição praticamente infinita (50 anos)
const LINHAS_MAXIMAS_TABELA = 36;  // evita tabelas gigantes na página
const SLOGAN = 'Periférico bom pra quem passa o dia no computador.';

/* Guarda o último total calculado para reaproveitar no parcelamento */
let ultimoTotalCompra = null;

/* ==========================================================
   Funções utilitárias
   ========================================================== */

// Atalho para localizar elementos pelo id
function getById(id) {
  return document.getElementById(id);
}

// Formata um número como moeda brasileira
function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Arredonda para centavos, evitando erros de ponto flutuante
function arredondar(valor) {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

// Mostra uma mensagem na página. tipo: 'ok', 'alerta', 'erro' ou vazio
function mostrarMensagem(id, texto, tipo) {
  const elemento = getById(id);
  elemento.innerText = texto;
  elemento.className = tipo ? 'mensagem ' + tipo : 'mensagem';
}

// Define o valor de um campo de resultado (dd) e sua cor de destaque
function definirValor(id, texto, tipo) {
  const elemento = getById(id);
  elemento.innerText = texto;
  elemento.className = tipo || '';
}

// Realça brevemente um bloco de resultado recém-gerado
function realcar(elemento) {
  elemento.classList.remove('realce');
  void elemento.offsetWidth; // reinicia a animação
  elemento.classList.add('realce');
}

// Remove todas as linhas de um tbody usando while
function esvaziarTabela(idCorpo) {
  const corpo = getById(idCorpo);
  while (corpo.firstChild) {
    corpo.removeChild(corpo.firstChild);
  }
}

// Cria uma linha de tabela a partir de uma lista de textos
function criarLinha(celulas) {
  const linha = document.createElement('tr');
  for (let i = 0; i < celulas.length; i++) {
    const celula = document.createElement('td');
    celula.innerText = celulas[i];
    linha.appendChild(celula);
  }
  return linha;
}

/*
  Lê e valida um campo numérico.
  opcoes: { inteiro: boolean, max: number }
  Retorna { erro: 'mensagem' } ou { valor: número }.
  Aceita vírgula como separador decimal (ex.: 1.250,50 ou 12,5).
*/
function lerNumero(id, rotulo, opcoes) {
  let texto = getById(id).value.trim();

  if (texto === '') {
    return { erro: 'Preencha o campo "' + rotulo + '".' };
  }

  if (texto.includes(',')) {
    texto = texto.replace(/\./g, '').replace(',', '.');
  }

  const numero = Number(texto);

  if (isNaN(numero) || !isFinite(numero)) {
    return { erro: 'O campo "' + rotulo + '" aceita apenas números.' };
  }
  if (opcoes.inteiro && numero !== parseInt(texto, 10)) {
    return { erro: 'O campo "' + rotulo + '" aceita apenas números inteiros, sem casas decimais.' };
  }
  if (numero < 0) {
    return { erro: 'O campo "' + rotulo + '" não pode ser negativo. Informe um valor maior que zero.' };
  }
  if (numero === 0) {
    return { erro: 'O campo "' + rotulo + '" deve ser maior que zero.' };
  }
  if (numero > opcoes.max) {
    return { erro: 'O campo "' + rotulo + '" aceita no máximo ' + opcoes.max.toLocaleString('pt-BR') + '.' };
  }

  return { valor: numero };
}

/* ==========================================================
   Simulador de compra (funcionalidades 1, 2, 3 e 4)
   ========================================================== */

// Devolve os dados do produto a partir do código (switch). null = inexistente.
function obterProduto(codigo) {
  switch (codigo) {
    case 'fone':
      return { nome: 'Headphone', preco: 150 };
    case 'mouse':
      return { nome: 'Mouse', preco: 80 };
    case 'teclado':
      return { nome: 'Teclado', preco: 120 };
    case 'webcam':
      return { nome: 'Webcam', preco: 200 };
    default:
      return null;
  }
}

// Funcionalidade 1: subtotal = preço unitário x quantidade
function calcularSubtotal(preco, quantidade) {
  return arredondar(preco * quantidade);
}

// Funcionalidade 2: 5% a partir de 3 unidades e 10% a partir de 5 (if/else)
function obterPercentualDesconto(quantidade) {
  if (quantidade >= 5) {
    return 10;
  } else if (quantidade >= 3) {
    return 5;
  } else {
    return 0;
  }
}

// Funcionalidade 3: frete grátis a partir de R$ 200 ou com cupom, exceto entrega expressa
function verificarFreteGratis(subtotal, cupom, entregaExpressa) {
  const atingiuValor = subtotal >= LIMITE_FRETE_GRATIS;
  const temCupom = cupom === CUPOM_FRETE;
  return (atingiuValor || temCupom) && !entregaExpressa;
}

// Funcionalidade 4: ajuste conforme a forma de pagamento (switch)
function obterAjustePagamento(forma) {
  switch (forma) {
    case 'pix':
      return { rotulo: 'Pix', percentual: -5 };
    case 'debito':
      return { rotulo: 'Débito', percentual: 0 };
    case 'credito':
      return { rotulo: 'Crédito', percentual: 3 };
    default:
      return null;
  }
}

function limparDetalhesCompra() {
  const campos = ['sc-preco', 'sc-subtotal', 'sc-desconto', 'sc-frete', 'sc-ajuste', 'sc-total'];
  for (let i = 0; i < campos.length; i++) {
    definirValor(campos[i], '—', '');
  }
  mostrarMensagem('sc-mensagem', '', '');
  mostrarMensagem('sc-aviso', '', '');
  ultimoTotalCompra = null;
}

function erroCompra(texto) {
  limparDetalhesCompra();
  mostrarMensagem('sc-mensagem', texto, 'erro');
}

function calcularCompra() {
  limparDetalhesCompra();

  // --- Validação das entradas ---
  const produto = obterProduto(getById('sc-produto').value);
  if (produto === null) {
    erroCompra('Produto inexistente. Escolha um produto da lista.');
    return;
  }

  const leituraQtd = lerNumero('sc-quantidade', 'Quantidade', { inteiro: true, max: QUANTIDADE_MAXIMA });
  if (leituraQtd.erro) {
    erroCompra(leituraQtd.erro);
    return;
  }
  const quantidade = leituraQtd.valor;

  const entrega = getById('sc-entrega').value;
  if (entrega !== 'padrao' && entrega !== 'expressa') {
    erroCompra('Tipo de entrega inexistente. Escolha uma das opções da lista.');
    return;
  }
  const entregaExpressa = entrega === 'expressa';

  const ajuste = obterAjustePagamento(getById('sc-pagamento').value);
  if (ajuste === null) {
    erroCompra('Forma de pagamento inexistente. Escolha uma das opções da lista.');
    return;
  }

  const cupom = getById('sc-cupom').value.trim().toUpperCase();

  // --- Cálculos ---
  const subtotal = calcularSubtotal(produto.preco, quantidade);
  const percentualDesconto = obterPercentualDesconto(quantidade);
  const valorDesconto = arredondar(subtotal * percentualDesconto / 100);
  const valorProdutos = subtotal - valorDesconto;

  const freteGratis = verificarFreteGratis(subtotal, cupom, entregaExpressa);
  const freteBase = entregaExpressa ? FRETE_EXPRESSO : FRETE_PADRAO;
  const frete = freteGratis ? 0 : freteBase;

  const baseAjuste = valorProdutos + frete;
  const valorAjuste = arredondar(baseAjuste * ajuste.percentual / 100);
  const total = arredondar(baseAjuste + valorAjuste);

  // --- Apresentação dos resultados ---
  definirValor('sc-preco', formatarMoeda(produto.preco), '');
  definirValor('sc-subtotal', formatarMoeda(subtotal), '');

  if (percentualDesconto > 0) {
    definirValor('sc-desconto', '− ' + formatarMoeda(valorDesconto) + ' (' + percentualDesconto + '%)', 'ok');
  } else {
    definirValor('sc-desconto', 'Sem desconto', '');
  }

  if (freteGratis) {
    definirValor('sc-frete', 'Frete grátis', 'ok');
  } else {
    definirValor('sc-frete', formatarMoeda(frete), '');
  }

  if (ajuste.percentual < 0) {
    definirValor('sc-ajuste', ajuste.rotulo + ': − ' + formatarMoeda(Math.abs(valorAjuste)) + ' (' + Math.abs(ajuste.percentual) + '%)', 'ok');
  } else if (ajuste.percentual > 0) {
    definirValor('sc-ajuste', ajuste.rotulo + ': + ' + formatarMoeda(valorAjuste) + ' (' + ajuste.percentual + '%)', 'alerta');
  } else {
    definirValor('sc-ajuste', ajuste.rotulo + ': sem alteração', '');
  }

  definirValor('sc-total', formatarMoeda(total), '');
  ultimoTotalCompra = total;

  // Avisos sobre o cupom
  if (cupom !== '' && cupom !== CUPOM_FRETE) {
    mostrarMensagem('sc-aviso', 'O cupom "' + cupom + '" não é válido e foi ignorado.', 'alerta');
  } else if (cupom === CUPOM_FRETE && entregaExpressa) {
    mostrarMensagem('sc-aviso', 'O cupom FRETE não vale para entrega expressa.', 'alerta');
  }

  mostrarMensagem('sc-mensagem', 'Simulação realizada com sucesso.', 'ok');
  realcar(document.querySelector('#sim-compra .detalhes'));
}

function limparCompra() {
  getById('sc-produto').selectedIndex = 0;
  getById('sc-quantidade').value = '';
  getById('sc-entrega').selectedIndex = 0;
  getById('sc-cupom').value = '';
  getById('sc-pagamento').selectedIndex = 0;
  limparDetalhesCompra();
}

/* ==========================================================
   Parcelamento (funcionalidade 5 — for)
   ========================================================== */

function gerarParcelas() {
  esvaziarTabela('pc-corpo');
  getById('pc-tabela').hidden = true;

  const leitura = lerNumero('pc-valor', 'Valor a parcelar', { inteiro: false, max: VALOR_MAXIMO });
  if (leitura.erro) {
    mostrarMensagem('pc-mensagem', leitura.erro, 'erro');
    return;
  }

  const valor = leitura.valor;
  const corpo = getById('pc-corpo');

  // Parcelas de 1x a 12x, sem juros
  for (let parcelas = 1; parcelas <= 12; parcelas++) {
    const valorParcela = valor / parcelas;
    corpo.appendChild(criarLinha([parcelas + 'x', formatarMoeda(valorParcela)]));
  }

  getById('pc-tabela').hidden = false;
  realcar(getById('pc-tabela'));
  mostrarMensagem('pc-mensagem', 'Parcelamento de ' + formatarMoeda(valor) + ' gerado em até 12 vezes, sem juros.', 'ok');
}

// Copia o último total da simulação de compra para o campo de parcelamento
function usarTotalDaCompra() {
  if (ultimoTotalCompra === null) {
    mostrarMensagem('pc-mensagem', 'Calcule uma compra no simulador acima antes de usar o total.', 'alerta');
    return;
  }
  getById('pc-valor').value = ultimoTotalCompra.toFixed(2).replace('.', ',');
  gerarParcelas();
}

function limparParcelamento() {
  getById('pc-valor').value = '';
  esvaziarTabela('pc-corpo');
  getById('pc-tabela').hidden = true;
  mostrarMensagem('pc-mensagem', '', '');
}

/* ==========================================================
   Planejamento de compra (funcionalidade 6 — while)
   ========================================================== */

function planejarCompra() {
  esvaziarTabela('pl-corpo');
  getById('pl-tabela').hidden = true;
  getById('pl-resumo').innerText = '';
  getById('pl-nota').innerText = '';

  const leituraValor = lerNumero('pl-valor', 'Valor do produto', { inteiro: false, max: VALOR_MAXIMO });
  if (leituraValor.erro) {
    mostrarMensagem('pl-mensagem', leituraValor.erro, 'erro');
    return;
  }

  // A economia mensal é validada como maior que zero: evita laço infinito
  const leituraEconomia = lerNumero('pl-economia', 'Economia mensal', { inteiro: false, max: VALOR_MAXIMO });
  if (leituraEconomia.erro) {
    mostrarMensagem('pl-mensagem', leituraEconomia.erro, 'erro');
    return;
  }

  const valorProduto = leituraValor.valor;
  const economia = leituraEconomia.valor;

  // Laço while com limite de meses para nunca travar a página
  let acumulado = 0;
  let meses = 0;
  const historico = [];

  while (acumulado < valorProduto && meses < LIMITE_MESES) {
    meses = meses + 1;
    acumulado = arredondar(acumulado + economia);
    historico.push(acumulado);
  }

  getById('pl-resumo').innerText =
    'Valor do produto: ' + formatarMoeda(valorProduto) + ' • Economia mensal: ' + formatarMoeda(economia);

  // Mostra no máximo LINHAS_MAXIMAS_TABELA linhas
  const corpo = getById('pl-corpo');
  const linhasExibidas = meses > LINHAS_MAXIMAS_TABELA ? LINHAS_MAXIMAS_TABELA : meses;
  for (let i = 0; i < linhasExibidas; i++) {
    corpo.appendChild(criarLinha([String(i + 1), formatarMoeda(historico[i])]));
  }
  getById('pl-tabela').hidden = false;
  realcar(getById('pl-tabela'));

  if (meses > LINHAS_MAXIMAS_TABELA) {
    getById('pl-nota').innerText = 'Exibindo os primeiros ' + LINHAS_MAXIMAS_TABELA + ' de ' + meses + ' meses.';
  }

  if (acumulado >= valorProduto) {
    const palavra = meses === 1 ? 'mês' : 'meses';
    mostrarMensagem('pl-mensagem', 'Tempo necessário: ' + meses + ' ' + palavra + '.', 'ok');
  } else {
    mostrarMensagem('pl-mensagem',
      'A meta informada ainda não foi atingida em ' + LIMITE_MESES + ' meses. Aumente a economia mensal.', 'alerta');
  }
}

function limparPlanejamento() {
  getById('pl-valor').value = '';
  getById('pl-economia').value = '';
  esvaziarTabela('pl-corpo');
  getById('pl-tabela').hidden = true;
  getById('pl-resumo').innerText = '';
  getById('pl-nota').innerText = '';
  mostrarMensagem('pl-mensagem', '', '');
}

/* ==========================================================
   Funcionalidades adicionais (DOM)
   ========================================================== */

// Saudação conforme o período do dia
function obterPeriodo() {
  const hora = new Date().getHours();
  if (hora < 12) {
    return 'Bom dia';
  } else if (hora < 18) {
    return 'Boa tarde';
  } else {
    return 'Boa noite';
  }
}

// Personalização: saudação com o nome informado
function cumprimentar() {
  const nome = getById('nome').value.trim();

  if (nome === '') {
    mostrarMensagem('msg-global', 'Informe seu nome para receber a saudação.', 'erro');
    return;
  }
  if (!isNaN(Number(nome))) {
    mostrarMensagem('msg-global', 'Digite um nome, não um número.', 'erro');
    return;
  }
  if (nome.length < 2 || nome.length > 40) {
    mostrarMensagem('msg-global', 'O nome deve ter entre 2 e 40 caracteres.', 'erro');
    return;
  }

  getById('saudacao').innerText = obterPeriodo() + ', ' + nome + '! Boas compras na Volt Store.';
  mostrarMensagem('msg-global', 'Saudação atualizada.', 'ok');
}

function limparNome() {
  getById('nome').value = '';
  getById('saudacao').innerText = SLOGAN;
  mostrarMensagem('msg-global', '', '');
}

// Alternância entre tema claro e escuro
function aplicarTema(tema) {
  document.documentElement.setAttribute('data-theme', tema);
  const botao = getById('btn-tema');
  botao.innerText = tema === 'dark' ? 'Tema claro' : 'Tema escuro';
  botao.setAttribute('aria-pressed', tema === 'dark' ? 'true' : 'false');
}

function alternarTema() {
  const atual = document.documentElement.getAttribute('data-theme');
  aplicarTema(atual === 'dark' ? 'light' : 'dark');
}

// Mostrar ou ocultar a seção "Entrega e descontos"
function alternarInformacoes() {
  const secao = getById('politicas');
  const botao = getById('btn-info');
  const estavaOculta = secao.hidden;

  secao.hidden = !estavaOculta;
  botao.innerText = estavaOculta ? 'Ocultar informações' : 'Mostrar informações';
  botao.setAttribute('aria-expanded', estavaOculta ? 'true' : 'false');
}

// Limpeza geral de todos os simuladores
function limparTudo() {
  limparCompra();
  limparParcelamento();
  limparPlanejamento();
  mostrarMensagem('msg-global', 'Todos os campos e resultados dos simuladores foram limpos.', 'ok');
}

/* ==========================================================
   Associação dos eventos
   ========================================================== */

// Tema inicial segue a preferência do sistema
const prefereEscuro = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
aplicarTema(prefereEscuro ? 'dark' : 'light');

// Simulador de compra
getById('sc-calcular').addEventListener('click', calcularCompra);
getById('sc-limpar').addEventListener('click', limparCompra);

// Parcelamento
getById('pc-gerar').addEventListener('click', gerarParcelas);
getById('pc-usar-total').addEventListener('click', usarTotalDaCompra);
getById('pc-limpar').addEventListener('click', limparParcelamento);

// Planejamento
getById('pl-calcular').addEventListener('click', planejarCompra);
getById('pl-limpar').addEventListener('click', limparPlanejamento);

// Funcionalidades adicionais (funções anônimas e nomeadas)
getById('btn-saudar').addEventListener('click', cumprimentar);
getById('btn-limpar-nome').addEventListener('click', limparNome);
getById('btn-tema').addEventListener('click', function () {
  alternarTema();
});
getById('btn-info').addEventListener('click', alternarInformacoes);
getById('btn-limpar-tudo').addEventListener('click', limparTudo);

// Enter no campo de nome também cumprimenta
getById('nome').addEventListener('keydown', function (evento) {
  if (evento.key === 'Enter') {
    cumprimentar();
  }
});

// Botões dos cartões: selecionam o produto e levam ao simulador
const botoesSimular = document.querySelectorAll('.btn-simular');
for (let i = 0; i < botoesSimular.length; i++) {
  botoesSimular[i].addEventListener('click', function () {
    getById('sc-produto').value = botoesSimular[i].dataset.produto;
    mostrarMensagem('sc-mensagem', 'Produto selecionado. Informe a quantidade e calcule a compra.', 'ok');
    getById('simuladores').scrollIntoView({ behavior: 'smooth' });
    getById('sc-quantidade').focus({ preventScroll: true });
  });
}

// Enter nos campos dos simuladores executa o cálculo
const atalhosEnter = [
  ['sc-quantidade', calcularCompra],
  ['sc-cupom', calcularCompra],
  ['pc-valor', gerarParcelas],
  ['pl-valor', planejarCompra],
  ['pl-economia', planejarCompra]
];
for (let i = 0; i < atalhosEnter.length; i++) {
  getById(atalhosEnter[i][0]).addEventListener('keydown', function (evento) {
    if (evento.key === 'Enter') {
      atalhosEnter[i][1]();
    }
  });
}
