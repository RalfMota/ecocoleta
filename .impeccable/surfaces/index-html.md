---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["css/style.css","js/app.js"]
---

# Superfície: site inteiro (Início, Conta, Agendar coleta, Coletas pedidas, Painel)

Modo: Persuade no Início (recrutadores e catadores decidem em segundos); Operate nas telas de conta, agendamento, coletas e painel.
Público: catador autônomo no celular, na rua; recrutador avaliando portfólio. Morador completa o fluxo.
Tarefa principal: morador agenda; catador aceita e registra o peso; painel mostra o reciclado sem dados pessoais.
Restrições: nome EcoColeta Solidária e lixeira ilustrada ficam; logotipo antigo e layout de dezembro de 2026 recusados; Vue 3 via CDN sem build; testes e2e dependem dos ids e da estrutura dos formulários.

## Direction contract

THESIS: App ecológico padrão da categoria, feito com acabamento de produto real: claro, verde, amigável, onde o pedido de coleta (material, quilos, bairro, horário) é a unidade visual de todo o produto. Recusa o enfeite: sem gradiente decorativo, sem ícone de reciclagem em glifo, sem cartões iguais vazios.
OWN-WORLD: Fundo cinza esverdeado muito claro, superfícies brancas, verde-floresta como cor de ação e marca, menta para preenchimentos e etiquetas; cores da coleta seletiva só para identificar material. Cartões de 16 px de raio com sombra suave em duas camadas, botões em pílula, etiquetas de situação em pílula com texto. Atkinson Hyperlegible Next em tudo. Logotipo: pino de localização com folha dentro, mais a palavra EcoColeta em negrito e Solidária em peso leve.
STORY: O visitante entende em um olhar que o site liga quem separa o reciclável a quem coleta, vê como é um pedido de verdade e agenda (ou, se é catador, entra para aceitar pedidos).
FIRST VIEWPORT: Bloco verde-floresta de largura total com o título, uma frase e o botão branco "Agendar coleta" mais o link "Sou catador ou cooperativa"; um cartão de pedido de exemplo (rotulado) avança sobre a borda inferior do bloco, mostrando material, quilos, bairro, horário e "Aceitar coleta". No desktop, texto à esquerda e cartão à direita. Abaixo, a fileira de materiais com a lixeira ilustrada.
FORM: padrão da categoria (saída padrão escolhida pelo usuário), fora da lista ordenada; seed:608d58e27e197f38. Interação marcante: ao aceitar ou concluir, o cartão do pedido troca de grupo com uma transição curta e a etiqueta de situação muda de cor e texto.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
