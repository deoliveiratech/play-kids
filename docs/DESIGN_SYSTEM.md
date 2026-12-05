# Design System

## Identidade

Interface clara e acolhedora, com fundos creme, roxo de ação, coral de destaque, amarelo de celebração e cartões ilustrados. Os temas `peach` e `sky` distinguem perfis sem alterar a legibilidade.

## Tokens e padrões

- Tinta: `#292744`; secundário: `#77758b`; ação: `#785ce8`; coral: `#ff8175`; amarelo: `#ffd16f`; menta: `#81d8b5`.
- Raio de cartão: 18–29 px; botões de toque: mínimo aproximado 40 px; espaçamento baseado em 4/8 px.
- Tipografia arredondada com fallback de sistema, pesos fortes em títulos e instruções curtas.
- Cartões de jogo, filtros, botões de ação, controles de jogo, mensagens positivas e estados de foco visíveis.
- Perguntas de conhecimentos gerais usam ilustração local, alternativas grandes em cartões e explicação positiva após a resposta correta.
- Jogos de geografia usam símbolos incorporados ou SVG local e perguntas com quatro alternativas em cartões grandes.
- Layout mobile-first com adaptação a telas estreitas e respeito à preferência por movimento reduzido.

Os estilos estão centralizados em `src/styles.css`. A fonte é baseada em fontes de sistema para não exigir requisições externas.
