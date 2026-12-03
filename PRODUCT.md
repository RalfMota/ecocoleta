# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Catadores e cooperativas de Campo Grande (MS).** O caso principal é o catador autônomo usando o celular na rua: tela pequena, sol forte, pouca familiaridade com aplicativos. A tarefa é ver pedidos de coleta perto, aceitar os que consegue buscar e registrar o peso na hora da coleta.
- **Recrutadores** que abrem o projeto como peça de portfólio do autor (Ralf Diego Mota, formando em TI). Julgam em segundos se o trabalho parece produto real e bem resolvido.
- Moradores de Campo Grande, que agendam a coleta do reciclável separado em casa. Necessários para o fluxo, mas não foram apontados como o público a convencer primeiro.

## Product Purpose

Ligar quem separa o reciclável em casa a quem vive de coletá-lo. O morador agenda a coleta (material, quantidade estimada, data, horário, endereço, bairro); o catador aceita o pedido e registra o peso real; o painel público mostra quanto foi reciclado. Sucesso é o catador conseguir trabalho sem intermediário e o morador ver a coleta acontecer.

## Positioning

O catador é tratado como prestador de serviço com fluxo próprio: vê o pedido só com bairro, aceita, recebe o endereço depois do aceite e registra o peso que vira o número do painel. O volume reciclado vem do peso registrado por quem coletou, não de uma estimativa do morador.

## Operating Context

- Projeto Integrador do curso de Tecnologia da Informação da UFMS Digital, usado também em atividades de extensão.
- Demonstração pública em GitHub Pages: https://ralfmota.github.io/ecocoleta/
- Dados ficam no `localStorage` do navegador (protótipo, sem senha). Há um modelo PostgreSQL versionado em `database/`, ainda não ligado ao front-end.

## Capabilities and Constraints

- Stack existente: Vue 3 via CDN, sem build; HTML, CSS e JavaScript em `index.html`, `css/style.css`, `js/app.js`, `js/logica.js`.
- Telas: Início, Entrar ou criar conta (perfis morador e catador), Agendar coleta, Coletas pedidas (catador), Painel.
- Situações da coleta: Agendada, Aceita, Concluída, Cancelada (cancelamento ainda não implementado).
- Materiais: Papel e papelão, Plástico, Vidro, Metal, Misto.
- O painel é público e não pode mostrar nome nem endereço de ninguém.
- Testes: Vitest (regras), Playwright de ponta a ponta (360 px e 1366 px), CI no GitHub Actions.
- Ainda não implementado: URL por tela, cancelamento, filtros por bairro e material.

## Brand Commitments

- O nome **EcoColeta Solidária** continua.
- A **lixeira ilustrada** que reage ao material escolhido continua como elemento do produto.
- O logotipo anterior (quatro quadrados coloridos) foi rejeitado por lembrar o logotipo do Windows/Office antigo. O layout do redesenho de dezembro de 2026 também foi rejeitado.
- As cores da coleta seletiva (CONAMA 275/2001) não são compromisso: podem ser usadas ou não.
- **Direção visual escolhida pelo autor: o padrão da categoria de apps ecológicos**, executado com acabamento de produto real, sem ironia nem enfeite fora do padrão. Régua de acabamento: Cataki e Too Good To Go. As direções "Saco de ráfia" e "Carroça pintada" foram apresentadas e recusadas.

## Evidence on Hand

- 278 kg de dados de demonstração, rotulados como tal na interface.
- Não há depoimentos, parceiros, cooperativas reais, números de uso nem imprensa. Nada disso pode ser inventado.
- Referência de mercado: Cataki (app brasileiro que liga catadores a quem descarta).

## Product Principles

1. O catador decide em um olhar: material, quantidade, bairro e horário antes de qualquer outra coisa.
2. Funciona com uma mão, no sol, para quem usa pouco o celular: alvos grandes, texto grande, palavras simples.
3. Privacidade por padrão: endereço só depois do aceite, painel sem dados pessoais.
4. Número de impacto honesto: só o peso registrado entra no total, e a demonstração é rotulada.
5. Parecer produto real, não exercício de faculdade.

## Accessibility & Inclusion

WCAG 2.2 AA. Considerar baixa familiaridade digital e baixa escolaridade de parte dos catadores: texto em pt-BR simples, estado sempre escrito (nunca só cor), alvos de toque de 44 px ou mais, contraste alto para uso ao ar livre.
