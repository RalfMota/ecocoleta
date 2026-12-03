---
name: EcoColeta Solidária
description: Agende a coleta do seu reciclável; um catador de Campo Grande busca na sua porta.
colors:
  verde-floresta: "#0b5545"
  verde-floresta-escuro: "#083f33"
  menta: "#e2f3ea"
  menta-borda: "#b6dfc9"
  folha: "#9fe0bb"
  fundo-cinza-verde: "#f3f6f4"
  superficie: "#ffffff"
  tinta: "#13211c"
  tinta-suave: "#4d5d56"
  tinta-apagada: "#5f6f68"
  linha: "#dbe4df"
  trilho: "#e7eeea"
  material-papel: "#2457d6"
  material-plastico: "#d9363e"
  material-vidro: "#0c8068"
  material-metal: "#b88a00"
  material-misto: "#66756e"
  situacao-aceita: "#1b4db3"
  situacao-aceita-fundo: "#e5edfc"
  erro: "#a11b1b"
  erro-fundo: "#fdecec"
  erro-borda: "#f2b8b8"
  erro-campo: "#c42020"
  aviso-fundo: "#fff6dd"
  aviso-borda: "#efd48a"
  linha-forte: "#b9c7c0"
  fundo-escuro: "#0f1714"
  superficie-escuro: "#18231f"
  tinta-escuro: "#e8efeb"
  tinta-suave-escuro: "#a9b8b1"
  linha-escuro: "#2b3833"
  menta-escuro: "#133a2f"
  acao-escuro: "#7dd3ad"
  acao-texto-escuro: "#06231b"
  hero-escuro: "#0e4a3d"
  material-papel-escuro: "#5889e6"
  material-plastico-escuro: "#e85f61"
  material-vidro-escuro: "#00b0a2"
  material-metal-escuro: "#ca8f12"
  material-misto-escuro: "#8b9993"
typography:
  display:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 7vw, 3.5rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  impacto:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 8vw, 4rem)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  numero-destaque:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 6vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 5vw, 2.6rem)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.025em"
  numero-painel:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "2.4rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.025em"
    fontFeature: "tnum"
  secao:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "clamp(1.55rem, 3.5vw, 2rem)"
    fontWeight: 800
    lineHeight: 1.12
  numero:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.85rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  numero-texto:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 800
    lineHeight: 1.05
  title:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.45rem"
    fontWeight: 800
    lineHeight: 1.12
  cartao-titulo:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.12
  subtitulo:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 700
    lineHeight: 1.3
  lead:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.08rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.97rem"
    fontWeight: 700
    lineHeight: 1.3
  legenda:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.5
  pequeno:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 700
    lineHeight: 1.5
  nav:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 600
    lineHeight: 1.3
rounded:
  bloco: "4px"
  icone: "10px"
  campo: "12px"
  cartao: "16px"
  pilula: "999px"
spacing:
  xs: "0.4rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.25rem"
  xl: "2.25rem"
components:
  button-primary:
    backgroundColor: "{colors.verde-floresta}"
    textColor: "{colors.superficie}"
    rounded: "{rounded.pilula}"
    padding: "0 1.5rem"
    height: "3.25rem"
  button-primary-hover:
    backgroundColor: "{colors.verde-floresta-escuro}"
  button-outline:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.verde-floresta}"
    rounded: "{rounded.pilula}"
    height: "3.25rem"
  button-light:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.verde-floresta}"
    rounded: "{rounded.pilula}"
    height: "3.25rem"
  input:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.campo}"
    height: "3.25rem"
    padding: "0.6rem 0.95rem"
  chip-material:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.campo}"
    height: "3.25rem"
  card:
    backgroundColor: "{colors.superficie}"
    rounded: "{rounded.cartao}"
    padding: "1.15rem"
  status-pill:
    backgroundColor: "{colors.trilho}"
    textColor: "{colors.tinta-suave}"
    rounded: "{rounded.pilula}"
    padding: "0.15rem 0.65rem"
  status-pill-concluida:
    backgroundColor: "{colors.menta}"
    textColor: "{colors.verde-floresta}"
  nav-bottom-active:
    backgroundColor: "{colors.menta}"
    textColor: "{colors.verde-floresta}"
    rounded: "{rounded.pilula}"
---

# Design System: EcoColeta Solidária

## Overview

**Creative North Star: "O Pedido à Vista"**

O EcoColeta segue o padrão dos apps ecológicos (escolha do autor, com Cataki e Too Good To Go como régua de acabamento): fundo claro, superfícies brancas, um verde-floresta que é ao mesmo tempo marca e ação. O que dá identidade não é enfeite, é o pedido de coleta. Material, quilos, bairro, horário e situação aparecem sempre no mesmo cartão, da simulação em Como funciona à tela do catador, para que quem usa pouco o celular reconheça a mesma coisa em todo lugar.

A densidade é baixa e a leitura vem antes de tudo: fonte feita para legibilidade, texto grande, alvos de 52 px, situação sempre escrita. A cor quase só trabalha: verde para agir, cores da coleta seletiva para identificar material, uma pílula colorida para a situação.

O logotipo é um pino de localização com uma folha dentro, porque a coleta acontece no endereço de quem separou. O logotipo anterior (quatro quadrados coloridos) foi recusado por lembrar o Windows/Office.

**Key Characteristics:**

- Um cartão de pedido como unidade visual de todo o produto.
- Verde-floresta como única cor de ação; menta para preenchimentos.
- Cores de material só em selos, ícones, lixeiras e barras.
- Botões, situações e navegação ativa em pílula; cartões com 16 px de raio.
- Lixeira ilustrada que abre a tampa ao escolher o material.

## Colors

Restrito: neutros esverdeados mais uma cor de marca, com as cores da coleta seletiva reservadas ao material.

### Primary

- **Verde-floresta** (`verde-floresta`): botões principais, bloco do hero, link ativo, logotipo, números de impacto. Escurece para `verde-floresta-escuro` no hover.
- **Menta** (`menta`, borda `menta-borda`): preenchimento de destaque (bloco de impacto, número principal do painel, item ativo da navegação inferior, mensagens de sucesso, passo numerado).
- **Folha** (`folha`): a folha do logotipo, a seleção de texto e o anel breve de realce do cartão recém-alterado.

### Neutral

- **Fundo cinza-verde** (`fundo-cinza-verde`): fundo de todas as páginas.
- **Superfície** (`superficie`): cartões, campos, topo e barra inferior.
- **Tinta** (`tinta`), **tinta suave** (`tinta-suave`) e **tinta apagada** (`tinta-apagada`): texto principal, texto de apoio e valores vazios ou placeholders. Todas passam de 4,5:1 sobre branco.
- **Linha** (`linha`) e **trilho** (`trilho`): bordas, divisores, fundo do seletor de perfil e da situação "Agendada". **Linha forte** (`linha-forte`) é a borda do campo no hover.

### Mensagens

- **Aviso** (`aviso-fundo`, `aviso-borda`): pedido para entrar ou trocar de perfil.
- **Erro** (`erro`, `erro-fundo`, `erro-borda`; `erro-campo` na borda do campo inválido): falha ao salvar e validação.

### Material

- **Papel** (`material-papel`), **Plástico** (`material-plastico`), **Vidro** (`material-vidro`), **Metal** (`material-metal`), **Misto** (`material-misto`). Partem da Resolução CONAMA 275/2001, com o verde do vidro puxado para o azul e o amarelo do metal escurecido para ocre: assim os quatro passam no validador de paleta (faixa de luminosidade, croma, separação para daltonismo e contraste de 3:1 com o fundo). O Misto é o cinza de "outros" e fica fora do conjunto validado. Texto dentro de um bloco de material: branco, exceto sobre Metal, onde é tinta. Nos selos, o texto é a cor do material misturada com 55% de preto, e o fundo, a cor com 12% sobre branco.

### Modo escuro

Segue a preferência do sistema (`prefers-color-scheme`), e o botão de sol e lua no topo troca à mão; a escolha fica salva no navegador e é aplicada antes da primeira pintura, sem piscar. Não é uma inversão: cada papel tem seu próprio valor escuro.

- **Fundo** (`fundo-escuro`) e **superfície** (`superficie-escuro`): preto esverdeado e um degrau acima para cartões, topo e barra inferior.
- **Tinta** (`tinta-escuro`, `tinta-suave-escuro`) e **linha** (`linha-escuro`): texto claro esverdeado e divisores discretos.
- **Ação** (`acao-escuro` com `acao-texto-escuro`): o verde vira menta clara com texto verde-escuro, porque branco sobre verde médio não alcançaria contraste. Links e títulos de destaque usam o mesmo menta.
- **Hero** (`hero-escuro`): o bloco continua verde, um pouco mais fundo, com o botão claro em cinza-menta.
- **Materiais** (`material-*-escuro`): tons próprios validados contra a superfície escura (faixa de luminosidade, croma, daltonismo e contraste de 3:1), todos com texto escuro dentro dos blocos.
- **Sombras** ficam mais densas e neutras; a separação vem principalmente do degrau entre fundo e superfície.

### Named Rules

**The Cor-Quer-Dizer-Material Rule.** Azul, vermelho, amarelo e o verde do vidro só aparecem para identificar material. Nunca como decoração ou cor de interface.

**The Um-Verde-Age Rule.** Só o verde-floresta pede ação. Um segundo botão usa contorno, nunca outra cor.

## Typography

**Body Font:** Atkinson Hyperlegible Next (fallback system-ui), arquivo variável 200–800 hospedado no projeto.

**Character:** Uma família só, escolhida por legibilidade (letras desambiguadas, zero cortado) para leitura no sol e por quem lê pouco. A hierarquia vem de peso (800 nos títulos, 700 em rótulos, 400 no texto) e tamanho.

### Hierarchy

- **Display** (800, `clamp(2.1rem, 7vw, 3.5rem)`, 1.04, -0.03em): só o título do hero, até 15 caracteres por linha.
- **Headline** (800, `clamp(1.9rem, 5vw, 2.6rem)`, 1.12): título de cada página.
- **Title** (800, 1.45rem; seções da Início vão até 2rem): títulos de grupo ("Minhas coletas", "Pedidos abertos").
- **Body** (400, 1.0625rem, 1.55): texto corrido; textos de apoio em até 40rem de largura.
- **Label** (700, 0.97rem): rótulos de campo, nome de material, itens de navegação.
- **Número** (800, 1.85rem, numerais tabulares): quilos no cartão de pedido; maiores no impacto e no painel.

### Named Rules

**The Sem-Caixa-Alta Rule.** Nada em caixa alta nem com espaçamento aberto. Rótulos são frases curtas em caixa normal.

## Layout

Mobile-first. Contêiner de até 1120 px com margem lateral `clamp(1rem, 4vw, 2rem)`. No celular a navegação é uma barra inferior fixa de quatro itens (com área segura); a partir de 760 px vira links em pílula no topo, com "Entrar"/nome em verde. Pontos de quebra: 480 px (campos lado a lado), 560 e 640 px (chips e materiais em 3 colunas), 760 px (navegação), 820 px (colunas de "Como funciona" e números do painel), 900 px (hero em duas colunas e resumo do pedido fixo à direita), 980 px (5 materiais por linha). Listas de pedidos usam grade automática com cartões de no mínimo 18,5rem. Dentro de grades o espaçamento vem só do `gap`.

## Elevation & Depth

Profundidade leve em duas camadas, sempre neutra.

### Shadow Vocabulary

- **Cartão** (`box-shadow: 0 1px 2px rgba(19,33,28,.06), 0 8px 24px -12px rgba(19,33,28,.18)`): todo cartão, material e lista compacta.

### Named Rules

**The Sombra-Neutra Rule.** Sombras nunca são coloridas e nunca têm deslocamento zero. Destaques planos (impacto, número principal) usam menta com borda, sem sombra.

## Shapes

Cantos suaves e consistentes: 12 px em campos, chips e mensagens; 16 px em cartões; pílula (999 px) em botões, situações, selos de material, seletor de perfil e item ativo da navegação. Bordas de 1–1,5 px em `linha`; nenhuma barra lateral colorida em caixas arredondadas.

## Components

### Buttons

- **Shape:** pílula, altura 52 px, peso 700.
- **Primário:** verde-floresta com texto branco; hover escurece; aperto reduz a 98%.
- **Contorno:** branco, texto verde, borda `linha` que fica verde no hover.
- **Claro:** branco com texto verde, só sobre o bloco verde do hero; hover menta.
- **Carregando:** desabilitado com rótulo terminado em reticências ("Agendando…").

### Grupos de opções (perfil e material)

- **Estrutura:** `fieldset` com `legend` e `input type="radio"` nativos dentro dos rótulos. O input fica invisível cobrindo o rótulo inteiro: o clique, as setas e o Tab funcionam como num radio comum.
- **Foco:** contorno verde de 3 px no rótulo enquanto o radio tem foco de teclado.
- **Perfil:** segmento em pílula sobre `trilho`; a opção marcada vira pílula na cor de ação, com check e texto `acao-texto`.
- **Material:** o chip marcado ganha fundo tingido, borda dupla na cor do material e check à direita. O erro de material aparece dentro do grupo, logo abaixo da legenda.
- **Marcação nunca só por cor:** toda opção marcada leva o check.

### Chips (material)

- **Style:** branco, borda `linha`, ícone na cor do material, 52 px de altura.
- **State:** selecionado ganha fundo da cor do material a 10% e borda dupla na cor do material.

### Cards / Containers

- **Corner Style:** 16 px.
- **Background:** branco sobre o fundo cinza-verde.
- **Shadow Strategy:** sombra de cartão (ver Elevation).
- **Internal Padding:** 1.15rem nos cartões de pedido; `clamp(1.15rem, 3.5vw, 1.75rem)` nos demais.

### Inputs / Fields

- **Style:** branco, borda 1,5 px `linha`, 12 px, 52 px de altura, rótulo em negrito acima.
- **Focus:** borda verde e halo verde translúcido de 3 px.
- **Error:** borda vermelha, `aria-invalid`, mensagem em negrito vermelho logo abaixo.

### Navigation

- **Celular:** barra inferior branca, ícone de traço 1,8 px sobre rótulo; ativo em verde com pílula menta atrás do ícone.
- **Desktop:** links em pílula; hover em `trilho`, ativo em menta, conta em verde sólido.

### Caminhos do hero

Dois caminhos com o mesmo peso no bloco verde: uma pergunta curta em branco translúcido sobre cada botão claro ("Separou reciclável em casa?" → **Agendar coleta**; "É catador ou cooperativa?" → **Entrar como catador**, ou **Ver coletas pedidas** para o catador conectado). Empilhados no celular, lado a lado a partir de 560 px. O verbo diz para onde o botão leva.

### Foto da abertura

Foto de mãos separando recicláveis (opção 1, cottonbro studio via Pexels; atribuição em `assets/images/CREDITOS.md`), em área própria ao lado do texto no computador (3:2) e abaixo da identificação do protótipo e dos dois caminhos no celular. O texto nunca fica sobre a foto: o verde segura o título e os botões. `<img>` com `srcset` 480/768/1200 em WebP, `width`/`height` e `aspect-ratio` reservando o espaço, `fetchpriority="high"` por ser o maior elemento da primeira tela.

### Simulação em Como funciona

O antigo cartão de exemplo do hero virou "Exemplo de coleta": o cartão de pedido real (Plástico, 18 kg estimados, Amambaí, sábado às 09h30) avança por Agendada → Aceita → Concluída (17 kg registrados) num único botão ("Ver simulação" → "Próxima etapa" → "Recomeçar"), para o foco do teclado não se perder. Uma trilha de três chips mostra o progresso e uma frase curta diz quem agiu, anunciada em região `aria-live`. Troca de 200 ms (opacidade e 4 px) só quando a pessoa aciona; com movimento reduzido é imediata. O estado vive só na tela: nada vai para o armazenamento nem para o painel.

### Cartão de pedido (signature)

Selo de material (ícone + nome em pílula tingida) e situação escrita na mesma linha; quilos em número grande seguido de "estimados" ou "registrados"; data, horário e bairro em texto de apoio; endereço completo só para o catador que aceitou; ação em pílula verde de largura total ou formulário de peso (rótulo em cima, campo e botão lado a lado). Ao aceitar ou concluir, a página rola até o cartão, coloca o foco nele e um anel `folha` some em 2 s.

### Volume por material

Barra segmentada de 28 px, com uma parte por material, do maior para o menor, separadas por 2 px de fundo e com cantos de 4 px. A porcentagem fica impressa dentro do bloco quando ele tem 12% ou mais. Embaixo vem a legenda: ícone do material num quadrado da cor dele, nome e quilos; a porcentagem aparece ao lado do nome só quando não coube no bloco. Ao passar o mouse, tocar ou focar com o teclado, uma dica mostra quilos (em destaque), nome e porcentagem. Os blocos crescem da esquerda uma vez, ao entrar na tela.

### Situação

Pílula com ponto e texto: Agendada (cinza), Aceita (azul), Concluída (menta e verde), Cancelada (vermelho). O texto sempre carrega o significado.

### Lixeira ilustrada

SVG de corpo e tampa na cor do material, frisos brancos translúcidos e ícone do material. A tampa gira 22° ao passar o mouse, focar ou escolher o material.

### Desfazer, desistir e conferência de peso

- **Desfazer:** botão pequeno de contorno dentro da mensagem de retorno (menta) por 10 s depois de aceitar ou desistir.
- **Desistir desta coleta:** botão discreto (texto sublinhado em `tinta-suave`, sem fundo) no pé do cartão aceito; ação secundária, nunca na cor de ação.
- **Conferência de peso:** caixa de aviso (`aviso-fundo` e `aviso-borda`) dentro do cartão, com o peso digitado em negrito, a estimativa do morador e dois botões pequenos: **Sim, registrar X kg** (ação) e **Corrigir** (contorno).

### Demonstração

- **Entrada:** seção "Só quer conhecer?" logo abaixo do hero, entre filetes de 1 px, com **Explorar como morador** e **Explorar como catador** em botões de contorno.
- **Faixa:** durante a demonstração, uma faixa em `aviso-fundo` sob o topo diz que os dados são fictícios e oferece **Ver como catador/morador** e **Sair da demonstração**. Perfis e pedidos fictícios levam "(demonstração)" no nome.

### Listas de etapas (Como funciona)

Sem caixas: cada lista tem um título verde sobre um filete de 2 px na cor de ação, etapas numeradas em círculos menta e separadores de 1 px em `linha`. Superfícies elevadas ficam para o que se toca (materiais, cartões de pedido, formulários).

## Do's and Don'ts

### Do:

- **Do** mostrar todo pedido de coleta no cartão de pedido, com os mesmos campos na mesma ordem.
- **Do** escrever a situação em texto dentro da pílula; a cor só reforça.
- **Do** manter alvos de toque de 52 px nos controles principais e no mínimo 44 px em qualquer elemento interativo.
- **Do** rotular dados de demonstração onde aparecerem ("Exemplo de coleta", "Inclui 278 kg de dados de demonstração").

### Don't:

- **Don't** voltar ao logotipo de quadrados coloridos nem a qualquer marca que lembre Windows/Office.
- **Don't** usar azul, vermelho ou amarelo de material como cor de interface.
- **Don't** usar sombra colorida, gradiente decorativo, glifo ♻ como ícone ou texto em caixa alta com espaçamento aberto.
- **Don't** mostrar nome ou endereço de morador fora da tela do catador que aceitou a coleta.
