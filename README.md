# EcoColeta Solidária

Plataforma web para gestão de coleta seletiva e inclusão socioambiental em Campo Grande - MS.

**Demonstração online:** https://ralfmota.github.io/ecocoleta/

**Projeto de Extensão:** Programa de Extensão UFMS Digital (95DX7.200525)
**Disciplina:** Projeto Integrador de Tecnologia da Informação
**Autor:** Ralf Diego de Oliveira Mota

## Por que este projeto importa

O Brasil reciclou 8,3% dos resíduos sólidos urbanos em 2023 ([Panorama dos Resíduos Sólidos 2024, Abrema](https://www.metropoles.com/brasil/economia-br/reciclagem-no-brasil-ainda-e-baixa-mas-fatores-podem-reverter-cenario)), e quase 90% do material reciclável do país é coletado por catadores ([Ipea, citado pelo O Povo](https://www.opovo.com.br/noticias/brasil/2025/01/16/como-o-brasil-poderia-melhorar-a-destinacao-do-seu-lixo.html)). Ou seja, a reciclagem já depende dessas pessoas, mas o encontro entre quem separa o material em casa e quem vive dele ainda acontece no improviso: o morador não sabe a quem entregar, e o catador roda a cidade sem saber onde há material.

A EcoColeta transforma esse encontro num pedido com dados que os dois lados entendem:

- **Para o morador**, separar deixa de ser em vão: ele agenda dia e horário e acompanha quando alguém aceitou e quando a coleta foi feita.
- **Para o catador ou cooperativa**, cada pedido diz o material, a quantidade estimada e o bairro antes de sair de casa, o que ajuda a planejar a rota. O endereço completo só aparece depois do aceite, o que protege o morador.
- **Para quem acompanha o impacto** (cooperativa, escola, prefeitura ou ONG), o peso é o real, registrado na coleta, e não uma estimativa. O painel público soma os quilos por material sem expor nome nem endereço.

A interface foi desenhada para quem mais depende dela: o catador, com o celular na rua e debaixo de sol. Por isso a fonte é de alta legibilidade, os botões são grandes, as cores dos materiais seguem o padrão da coleta seletiva e a acessibilidade é testada automaticamente. Também há proteção contra erros comuns: dá para desfazer um aceite e o app pede confirmação quando o peso foge muito do estimado.

### Explore em 2 minutos

1. Abra a [demonstração](https://ralfmota.github.io/ecocoleta/) e, em "Como funciona", toque em **Ver simulação** para ver um pedido indo de agendado a concluído.
2. Clique em **Explorar como morador**. São dados fictícios, sem cadastro e separados de qualquer conta real. Agende uma coleta.
3. Na faixa de demonstração, troque para **catador**. Aceite um pedido (o desfazer fica disponível por 10 segundos) e registre o peso.
4. Abra o **Painel** e veja o total por material.
5. Teste o modo escuro (botão de lua) e a navegação só pelo teclado.

### O que o projeto demonstra

- **Processo completo, um módulo por vez:** análise do problema e requisitos, protótipo do front-end, plano de testes, modelagem do banco e CI/CD, sempre com branches e Pull Requests.
- **Front-end:** Vue.js 3, HTML5 semântico, CSS mobile-first, modo claro e escuro e acessibilidade (ARIA, teclado, movimento reduzido).
- **Testes:** plano com partição de equivalência e valores-limite; 38 testes unitários (Vitest); testes de ponta a ponta (Playwright) no celular e no computador, com zero violações de acessibilidade (axe); 5 testes de integração contra um PostgreSQL real.
- **Banco de dados:** modelo relacional em PostgreSQL com as regras de negócio garantidas por constraints (quantidade maior que zero, data de coleta não retroativa, cooperativa só para catadores).
- **Automação:** GitHub Actions com ESLint, Prettier, testes, varredura de segredos (Gitleaks) e análise de segurança (CodeQL); site empacotado em imagem Docker, com promoção para homologação e produção após aprovação manual (detalhes na seção de CI/CD).

## Conceito

A coleta seletiva depende de duas pontas que hoje se encontram com dificuldade: moradores que querem separar e destinar bem o lixo reciclável, e catadores e cooperativas que dependem desse material para gerar renda. A EcoColeta Solidária é o canal que organiza esse encontro:

- o **morador** cria uma conta, agenda a coleta (data, horário, endereço, bairro, material e quantidade estimada) e acompanha a situação: Agendada, Aceita ou Concluída;
- o **catador** se cadastra informando a cooperativa ou associação, vê os pedidos abertos só com o bairro, aceita os que pode buscar (o endereço completo aparece depois do aceite) e registra o peso real na coleta;
- um **painel de impacto** público mostra, em quilos, quanto já foi reciclado e por tipo de material, sem nome nem endereço de ninguém.

O projeto é o fio condutor das atividades do curso: a cada etapa, uma nova camada técnica foi acrescentada à mesma aplicação.

| Etapa           | Entrega                                                                 |
| --------------- | ----------------------------------------------------------------------- |
| Requisitos      | Análise do problema e levantamento de requisitos                        |
| Front-end       | SPA em HTML5, CSS3 e Vue.js                                             |
| Plano de testes | Estratégia, casos de teste e critérios de qualidade                     |
| Banco de dados  | Modelagem em PostgreSQL e controle de versão                            |
| Testes e CI/CD  | Testes automatizados, integração contínua e entrega contínua com Docker |

## Estado atual do projeto

O que existe de fato neste repositório:

- um **front-end 100% client-side** (Vue.js via CDN), com persistência em `localStorage`;
- um **modelo de dados PostgreSQL** modelado e versionado em `database/`, validado por testes de integração, mas **ainda não conectado ao front-end**;
- **testes automatizados e pipeline de CI/CD** (seção de CI/CD).

**A API em Node.js prevista no Plano de CI/CD ainda não foi implementada.** Quando existir, ela fará a ponte entre o front-end e o PostgreSQL, substituindo o `localStorage`, e os workflows em `.github/workflows/` são o lugar natural para acrescentar os jobs de build, teste e deploy dela.

## Requisitos implementados (front-end)

| Requisito | Descrição                                                       | Onde está                                                    |
| --------- | --------------------------------------------------------------- | ------------------------------------------------------------ |
| RF01      | Cadastro/login com perfis distintos (Morador e Catador)         | tela "Entrar ou criar conta"                                 |
| RF02      | Agendamento de recolhimento (data, horário, endereço, material) | tela "Agendar coleta"                                        |
| RF03      | Painel com volume total reciclado e histórico de coletas        | tela "Painel"                                                |
| —         | Catador aceita a coleta e registra o peso                       | tela "Coletas pedidas" (perfil catador)                      |
| RNF01     | Interface 100% responsiva (mobile-first)                        | `css/style.css`, breakpoints em 640px/760px/900px/980px      |
| RNF02     | Tempo de resposta abaixo de 2s                                  | aplicação 100% client-side, sem chamadas de rede bloqueantes |

## Como executar localmente

O site é estático, mas o JavaScript usa módulos ES (`<script type="module">`), que **o navegador não carrega ao abrir `index.html` direto do disco** (`file://`). É preciso servir a pasta por HTTP:

```bash
npx serve .
# ou
python3 -m http.server 8080
```

Depois, acesse `http://localhost:8080` (ou a porta indicada pelo `serve`). Não há etapa de build. As dependências do `npm install` são só de desenvolvimento (testes e qualidade de código).

## Decisões técnicas

**Framework escolhido — Vue.js 3 via CDN.**
O relatório de requisitos previa React ou Vue.js no front-end. Optou-se por Vue.js porque a API de Options do Vue permite montar uma aplicação reativa com poucos arquivos, sem etapa de build.

**Persistência — `localStorage` no protótipo, PostgreSQL como próximo passo.**
O front-end lê e grava em `localStorage` para manter o protótipo 100% client-side e fácil de demonstrar. O modelo relacional completo já está especificado em `database/` e é o alvo da integração via API.

**Lógica separada da interface (`js/logica.js`).**
Os cálculos do painel (total reciclado, volume por material, ordenação e filtros) ficam em funções puras, importadas por `js/app.js`. Isso permite testá-las isoladamente sem abrir o navegador.

**HTML semântico e acessível.**
`header`, `nav`, `main`, `section`, `footer` e `table` são usados pelo papel que exercem. Todo campo de formulário tem `label` associado, o seletor de material usa `role="radiogroup"`/`role="radio"` para leitores de tela, e o foco de teclado tem contorno visível (`:focus-visible`).

**CSS responsivo mobile-first.**
`css/style.css` define primeiro o layout de uma coluna (celular) e usa `@media (min-width: ...)` para introduzir grid de 2 a 5 colunas e o menu horizontal a partir de 760px.

**Identidade visual.**
Padrão de app ecológico: fundo claro, superfícies brancas e verde-floresta para marca e ação. O logotipo é um pino de localização com uma folha dentro, porque a coleta acontece no endereço de quem separou. O pedido de coleta (material, quilos, bairro, horário e situação) é a unidade visual do produto: aparece igual na simulação de "Como funciona" (que avança de agendada a concluída sem gravar nada), em "Minhas coletas" e na tela do catador. As cores da coleta seletiva (Resolução CONAMA 275/2001) servem só para identificar o material: azul papel, vermelho plástico, verde vidro, amarelo metal e cinza misto. A fonte é a Atkinson Hyperlegible Next (licença OFL, em `assets/fonts/`), desenhada para leitura em condições difíceis, o que ajuda no sol e para quem lê pouco. Há modo escuro no computador e no celular: ele segue a preferência do sistema, e o botão de sol e lua no topo troca à mão (a escolha fica salva no navegador). As cores escuras, incluindo as dos materiais, têm valores próprios validados para contraste e daltonismo. A foto da abertura é de cottonbro studio (Pexels), com atribuição em `assets/images/CREDITOS.md`. As decisões de produto ficam em `PRODUCT.md`; as visuais, em `DESIGN.md`.

**Responsividade e movimento.**
No celular a navegação fica em uma barra inferior, ao alcance do polegar; no computador volta para o topo. A tabela do histórico vira uma lista de blocos em telas estreitas e todos os alvos de toque têm pelo menos 44px. As animações têm função: a tampa da lixeira abre ao passar o mouse, focar ou escolher o material, o resumo do pedido se atualiza enquanto o formulário é preenchido, a coleta recém-aceita ou concluída ganha um destaque breve e o gráfico cresce quando entra na tela. Quem prefere movimento reduzido (`prefers-reduced-motion`) não vê animações.

**Dados de demonstração.**
O painel soma 278 kg de dados de exemplo (definidos em `js/app.js`) ao peso registrado nas coletas concluídas no navegador. Coletas apenas agendadas ou aceitas aparecem no histórico, mas não entram no total. A interface informa isso na própria tela.

**Falha ao salvar.**
Se o navegador recusar a gravação (armazenamento cheio ou bloqueado), a tela avisa, o foco vai para a mensagem, o botão volta ao normal e o que foi digitado continua no formulário para uma nova tentativa.

**Endereço por tela.**
Cada tela tem endereço próprio por hash (`#/agendar`, `#/coletas`, `#/painel`, `#/conta`), o que funciona no GitHub Pages sem configuração de servidor. O título da aba muda junto, recarregar mantém a tela e o botão Voltar do navegador volta à tela anterior.

**Proteções para o catador.**
Depois de aceitar ou desistir de uma coleta, o botão **Desfazer** fica disponível por 10 segundos, e cada coleta aceita tem **Desistir desta coleta**, que a devolve para Pedidos abertos. Se o peso registrado for mais de 3 vezes maior ou menor que um terço da estimativa, o app pede confirmação antes de concluir, porque esse número vai para o painel público.

**Demonstração para portfólio.**
Na página inicial, **Explorar como morador** e **Explorar como catador** abrem o app com perfis e pedidos fictícios, sem pedir e-mail nem endereço. Esses dados ficam em chaves próprias do navegador (`ecocoleta_demo_*`), criados uma única vez: alternar perfis e recarregar mantém o que foi feito, e sair da demonstração devolve a sessão real com as contas e coletas reais intactas.

## Estrutura de pastas

```
ecocoleta/
├── index.html              # marcação semântica e views da aplicação
├── css/
│   └── style.css           # tokens de design + CSS responsivo mobile-first
├── assets/
│   ├── fonts/              # Atkinson Hyperlegible Next (variável) e sua licença
│   ├── favicon.svg
│   └── og-image.png        # imagem de pré-visualização ao compartilhar o link
├── js/
│   ├── app.js              # estado, persistência e interface (Vue 3)
│   └── logica.js           # funções puras de cálculo, usadas pelo app e pelos testes
├── database/               # modelagem e manipulação de dados
│   ├── schema.sql          # CREATE TABLE, chaves e restrições (DDL)
│   ├── seed.sql            # dados de exemplo para testar o esquema
│   ├── consultas.sql       # INSERT/UPDATE/DELETE/SELECT de manipulação
│   ├── reset.sql           # limpa e zera os IDs, útil antes de rodar seed.sql de novo
│   └── er-diagram.png      # diagrama entidade-relacionamento
├── tests/                  # testes automatizados (Vitest)
│   ├── logica.test.js      # testes unitários
│   ├── db.integration.test.js  # testes de integração contra PostgreSQL
│   └── e2e/fase1.e2e.mjs   # teste de ponta a ponta (Playwright) dos fluxos de morador e catador
├── .github/workflows/      # pipelines de CI e CD (GitHub Actions)
├── Dockerfile              # imagem Nginx que serve o site estático
├── package.json            # scripts de teste/lint e dependências de desenvolvimento
└── README.md
```

## Banco de dados e controle de versão

### Modelo de dados

O protótipo do front-end guardava usuário, agendamento e material como objetos soltos no `localStorage`. A modelagem normaliza isso em quatro entidades relacionais (ver `database/er-diagram.png` e `database/schema.sql`):

- **usuarios** — moradores e catadores na mesma tabela, diferenciados pela coluna `perfil` (ENUM). Só catadores têm `cooperativa_id` preenchido, regra garantida por uma `CHECK constraint`.
- **cooperativas** — entidade de apoio para os catadores.
- **materiais** — tabela de apoio (lookup) para o tipo de material, em vez de texto livre repetido em cada agendamento.
- **agendamentos** — entidade principal, com chaves estrangeiras para `usuarios` e `materiais`, `status` controlado por ENUM e `CHECK` para impedir quantidade zero ou negativa. A data de coleta não pode ser retroativa enquanto o status for `agendado`; coletas já realizadas podem ter data passada.

Banco de dados alvo: **PostgreSQL**, conforme definido no relatório de requisitos.

### Como rodar o esquema

```bash
createdb ecocoleta
psql -d ecocoleta -f database/schema.sql
psql -d ecocoleta -f database/seed.sql
psql -d ecocoleta -f database/consultas.sql
```

Para repopular do zero depois de testar `consultas.sql` (ou depois de qualquer inserção que tenha falhado no meio), rode `database/reset.sql` antes de rodar `seed.sql` de novo. Ele zera também os contadores de ID (`SERIAL`), evitando erros de chave estrangeira por IDs fora de ordem.

### Controle de versão

O código é versionado com Git e hospedado no GitHub. O fluxo adotado é: uma branch por funcionalidade (`feature/...`), commits com mensagens descritivas no padrão _conventional commits_ e integração à `main` por Pull Request ou merge. Rode `git log --oneline --graph --all` para ver o histórico completo.

## Testes e integração/entrega contínuas (CI/CD)

### Como rodar os testes localmente

```bash
npm install
npm run lint          # ESLint
npm run format        # Prettier (--check)
npm test              # testes unitários (Vitest) — js/logica.js
```

O teste de ponta a ponta abre o site num Chromium real, em 360 px e 1366 px:

```bash
npx playwright install chromium
python3 -m http.server 8099 &
BASE_URL=http://localhost:8099/ npm run test:e2e
```

O teste de integração com o banco precisa de um PostgreSQL acessível. Localmente:

```bash
createdb ecocoleta_test
psql -d ecocoleta_test -f database/schema.sql
export DATABASE_URL=postgres://SEU_USUARIO@localhost:5432/ecocoleta_test
npm run test:db
```

Sem `DATABASE_URL` definida, `npm run test:db` pula os testes (não quebra a execução).

### O que o pipeline de CI (`.github/workflows/ci.yml`) faz a cada push/PR

| Job                       | O que valida                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lint-e-testes-unitarios` | ESLint, Prettier e os 38 testes unitários de `js/logica.js`                                                                                                                                                                                                                                                                  |
| `teste-ponta-a-ponta`     | Playwright em 360 e 1366 px com `@axe-core/playwright`: perfil pela origem, teclado nos grupos de opções, falha ao salvar, aceite com desfazer e desistência, conferência de peso, rotas e Voltar, demonstração sem tocar nos dados reais, painel sem dados pessoais e zero violações de acessibilidade nas telas principais |
| `teste-integracao-banco`  | Sobe um PostgreSQL real (service container), aplica `schema.sql` e roda os 5 testes de integração contra as constraints reais (`chk_data_nao_passada`, `chk_cooperativa_somente_catador`, `quantidade_kg > 0`)                                                                                                               |
| `varredura-de-segredos`   | Gitleaks — detecta credenciais commitadas por engano                                                                                                                                                                                                                                                                         |
| `analise-estatica-codeql` | CodeQL (gratuito em repositório público) — vulnerabilidades de JavaScript                                                                                                                                                                                                                                                    |

### O que o pipeline de CD (`.github/workflows/cd.yml`) faz a cada push em `main`

1. Builda **uma única imagem Docker** do site (`Dockerfile`, Nginx servindo os arquivos estáticos) e publica no Docker Hub.
2. "Deploya" essa mesma imagem no ambiente **staging**, com health check HTTP pós-deploy.
3. Só então libera o job de **production**, que fica bloqueado aguardando aprovação manual (GitHub Environment com _required reviewers_) e também roda health check e rollback automático em caso de falha.

**O CD está desativado por padrão.** Ele só roda quando a variável de repositório `CD_ENABLED` vale `true`, para não falhar a cada push enquanto os secrets do Docker Hub não existem. Os passos de deploy em si estão marcados como `TODO`, porque dependem de onde o site será hospedado de fato (por exemplo, um VPS via SSH, Render ou Fly.io).

A demonstração online não passa por esse pipeline: ela é publicada diretamente pelo **GitHub Pages**, a partir da branch `main`.

### Configuração necessária no GitHub (fazer uma vez, manualmente)

1. **Settings → Secrets and variables → Actions → Secrets**: `DOCKERHUB_USERNAME` e `DOCKERHUB_TOKEN` (um access token do Docker Hub, não a senha).
2. **Settings → Secrets and variables → Actions → Variables**: `STAGING_URL`, `PRODUCTION_URL` (URLs reais, assim que a hospedagem existir) e, por último, `CD_ENABLED` = `true` para ligar o CD.
3. **Settings → Environments**: criar `staging` e `production`; em `production`, marcar **Required reviewers** com você (ou outro mantenedor), que implementa o "gate" de aprovação manual descrito no plano.
4. **Settings → Branches → Branch protection rules** para `main`: marcar "Require status checks to pass before merging" e selecionar os 4 checks do `ci.yml`.
5. **Settings → Code security**: habilitar "Dependabot alerts", a forma gratuita e nativa do GitHub de cobrir a auditoria de dependências do plano.
6. **(Opcional) SonarCloud**: criar conta gratuita em sonarcloud.io para o repositório público, gerar um token e adicioná-lo como secret `SONAR_TOKEN`; depois descomentar o job `analise-sonarcloud` em `ci.yml`.
7. **(Opcional) CodeRabbit AI**: instalar o GitHub App em [coderabbit.ai](https://coderabbit.ai) (gratuito para repositórios públicos); ele comenta direto nos Pull Requests, sem workflow próprio.
