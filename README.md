# Volt Store — Loja virtual simplificada

Trabalho final de **Programação para a Web Front-End (PWF)** — IFPI
**Projeto 1: Loja virtual simplificada**

## Identificação do aluno

- **Nome:** Luiz Fernando
- **Curso:** Técnico em Desenvolvimento de Sistemas
- **Turma:** 266
- **Professor:** Ely Miranda

## Link da aplicação publicada

https://xluiz17.github.io/trabalho-final-pwf/

## Descrição

A Volt Store é uma loja fictícia de periféricos (headphone, mouse, teclado e webcam). A página apresenta o catálogo, as formas de pagamento e três simuladores na área lateral: compra, parcelamento e planejamento de compra. Nomes, preços e regras são fictícios e têm finalidade didática.

Tecnologias: HTML, CSS e JavaScript puros, sem frameworks.

## Funcionalidades implementadas

### Específicas do Projeto 1

| Nº | Funcionalidade | Como funciona |
|----|----------------|---------------|
| 1 | Calcular compra | Lê o produto e a quantidade e calcula o subtotal. |
| 2 | Desconto por quantidade | 5% a partir de 3 unidades e 10% a partir de 5 (`if/else`). |
| 3 | Verificar benefício | Frete grátis com subtotal a partir de R$ 200 ou cupom `FRETE`, desde que a entrega não seja expressa (`&&`, `\|\|`, `!`). |
| 4 | Forma de pagamento | `switch`: Pix com 5% de desconto, débito sem alteração e crédito com 3% de acréscimo. |
| 5 | Parcelamento | `for` gera as opções de 1x a 12x sem juros. |
| 6 | Planejamento de compra | `while` calcula quantos depósitos mensais são necessários. |

### Adicionais

- Saudação personalizada com o nome informado.
- Alternância entre tema claro e escuro.
- Botão para mostrar ou ocultar a seção "Entrega e descontos".
- Botão de limpeza geral, além de um botão "Limpar" em cada simulador.
- Destaque de cores nos resultados (verde para benefícios, amarelo para acréscimos e avisos, vermelho para erros).

### Validações

Campos vazios, valores não numéricos, negativos ou zero, valores acima do limite, decimais em campos inteiros, opções inexistentes, divisão por zero (economia mensal zero) e limite de 600 meses no `while`. Cada nova execução substitui os resultados anteriores. Nenhum resultado usa `alert`, `document.write` ou `console.log`.

### Decisões sobre as regras

- O frete grátis por valor considera o subtotal antes do desconto por quantidade.
- O ajuste do pagamento (Pix/crédito) incide sobre produtos com desconto mais o frete.
- Frete: R$ 18,00 (padrão) e R$ 35,00 (expressa).

## Estrutura de arquivos

```
trabalho-final-pwf/
├── index.html
├── estilos.css
├── scripts.js
├── README.md
└── imagens/
```

## Como publicar no GitHub Pages

1. Crie um repositório **público** chamado `trabalho-final-pwf` na sua conta do GitHub.
2. Envie todos os arquivos desta pasta para o repositório.
3. Vá em **Settings → Pages**, escolha a branch `main` e a pasta `/ (root)` e salve.
4. Aguarde alguns minutos e abra o link gerado. Envie no Google Sala de Aula o **link do site**, não o do repositório.

## Uso de inteligência artificial

- **Ferramentas utilizadas:** Claude (Anthropic), em conversa pelo chat, a partir do PDF do enunciado.

**Situações em que a IA ajudou:**

1. **Estrutura e estilo:** gerou o HTML semântico (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`) e o CSS externo com variáveis em `:root`, Flexbox, tabelas zebradas e responsividade com ponto de quebra em 768px.
2. **Lógica em JavaScript:** escreveu as funções dos seis simuladores do Projeto 1 (`if/else`, `switch`, `for` e `while`), as funcionalidades adicionais (saudação, tema, mostrar/ocultar seção e limpeza geral) e a validação dos campos, com mensagens exibidas na própria página.
3. **Testes e documentação:** executou testes automatizados no navegador (cálculos, mensagens de erro, botões e layout em desktop e celular) e ajudou a montar o README e o passo a passo de publicação no GitHub Pages.

**Situação em que corrigi, adaptei ou melhorei uma sugestão da IA:**

- A primeira versão do visual ficou genérica. Pedi uma aparência mais viva e, depois, menos "cara de IA". A IA refez o design com outra identidade (cores, tipografia, botões e ilustrações), e eu também adaptei o projeto com meus dados (nome, curso, turma e professor).

## Principais conhecimentos adquiridos

- Estrutura de uma página com HTML semântico e organização do layout com Flexbox.
- Uso de variáveis CSS, `@media` e temas claro e escuro.
- Manipulação do DOM com `getElementById`, `addEventListener`, `value` e `innerText`.
- Validação de entradas com `Number`, `parseInt` e `isNaN`, e tratamento de erros sem `alert`.
- Uso de `if/else`, `switch`, `for` e `while` na prática, com limite de repetições para não travar a página.
- Publicação de um site no GitHub Pages.
