// Teste de ponta a ponta: perfil pela origem, teclado nos grupos de opções,
// agendamento com falha ao salvar, aceite e conclusão pelo catador, painel sem
// dados pessoais e acessibilidade (axe) nas telas principais.
// Uso: sirva a raiz do projeto (ex.: python3 -m http.server 8099) e rode
//   BASE_URL=http://localhost:8099/ npm run test:e2e
// VUE_LOCAL=/caminho/vue.global.prod.js serve o Vue de um arquivo local quando não há acesso ao CDN.
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";

const BASE_URL = process.env.BASE_URL || "http://localhost:8099/";
const VUE_LOCAL = process.env.VUE_LOCAL;
const LARGURAS = [
  { nome: "celular", viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true },
  { nome: "desktop", viewport: { width: 1366, height: 850 } },
];

// Tira o foco de campos antes de navegar: no celular a barra inferior some
// enquanto um campo de texto está em foco (teclado virtual aberto).
async function navegar(page, rotulo) {
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  await page.locator(".navegacao a", { hasText: rotulo }).click();
  await page.waitForTimeout(450);
}

async function semViolacoes(page, tela) {
  const resultado = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  const resumo = resultado.violations.map(
    (v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].target.join(" ")}`
  );
  assert.deepEqual(resumo, [], `axe encontrou violações em ${tela}`);
}

const marcado = (page, nome) => page.getByRole("radio", { name: nome }).isChecked();
const focadoValor = (page) => page.evaluate(() => document.activeElement && document.activeElement.value);
const focadoId = (page) => page.evaluate(() => document.activeElement && document.activeElement.id);

async function preencherConta(page, { nome, email, extra, perfil }) {
  await page.fill("#nome", nome);
  await page.fill("#email", email);
  if (extra) await page.fill(perfil === "catador" ? "#cooperativa" : "#bairro", extra);
  await page.getByRole("button", { name: /Continuar como/ }).click();
  await page.waitForTimeout(1100);
}

async function sair(page) {
  await navegar(page, /Maria|João/);
  await page.getByRole("button", { name: "Sair da conta" }).click();
  await page.waitForTimeout(450);
}

async function cenario(browser, largura) {
  const contexto = await browser.newContext(largura);
  const page = await contexto.newPage();
  const errosPagina = [];
  page.on("pageerror", (e) => errosPagina.push(e.message));
  if (VUE_LOCAL) {
    await page.route("https://unpkg.com/**", (r) =>
      r.fulfill({ path: VUE_LOCAL, contentType: "application/javascript" })
    );
  }
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await semViolacoes(page, "Início");

  // 0. Painel no estado inicial: só a demonstração, rotulada, sem histórico.
  await navegar(page, /Painel/);
  await page.waitForTimeout(600);
  const painelInicial = await page.locator("main").innerText();
  assert.match(painelInicial, /278\s*kg/);
  assert.match(painelInicial, /dados de demonstração/);
  assert.match(painelInicial, /Nenhuma coleta registrada/);

  // 1. Entrada do catador marca catador, e a pessoa ainda pode trocar.
  await navegar(page, /Início/);
  await page.getByRole("button", { name: "Entrar como catador" }).click();
  await page.waitForTimeout(450);
  assert.equal(await marcado(page, "Sou catador(a)"), true, "entrada do catador marca catador");
  await page.getByText("Sou morador(a)").click();
  assert.equal(await marcado(page, "Sou morador(a)"), true, "rótulo clicável troca o perfil");
  await page.getByText("Sou catador(a)").click();

  // 2. Depois disso, a tela Agendar sem conta oferece entrar como morador...
  await navegar(page, /Agendar/);
  await page.getByRole("button", { name: "Entrar ou criar conta" }).click();
  await page.waitForTimeout(450);
  assert.equal(await marcado(page, "Sou morador(a)"), true, "vindo do agendamento, o perfil é morador");

  // ...e o caminho pelo material Vidro na Início abre o cadastro de morador direto.
  await page.getByText("Sou catador(a)").click();
  await navegar(page, /Início/);
  await page.locator(".material-botao", { hasText: "Vidro" }).click();
  await page.waitForTimeout(450);
  assert.equal(await marcado(page, "Sou morador(a)"), true, "vindo do material, o perfil é morador");
  assert.match(await page.locator("#material-escolhido").innerText(), /Material selecionado: Vidro/);
  await semViolacoes(page, "cadastro");

  // 3. Teclado no grupo de perfil: setas mudam foco e seleção; Tab sai do grupo.
  await page.getByRole("radio", { name: "Sou morador(a)" }).focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await marcado(page, "Sou catador(a)"), true, "seta direita seleciona catador");
  assert.equal(await focadoValor(page), "catador");
  await page.keyboard.press("ArrowLeft");
  assert.equal(await marcado(page, "Sou morador(a)"), true, "seta esquerda volta para morador");
  await page.keyboard.press("Tab");
  assert.equal(await focadoId(page), "nome", "Tab segue para o próximo campo");
  await page.keyboard.press("Shift+Tab");
  assert.equal(await focadoValor(page), "morador", "Shift+Tab volta para a opção marcada");
  const foco = await page.evaluate(
    () => getComputedStyle(document.activeElement.closest("label")).outlineStyle
  );
  assert.equal(foco, "solid", "o foco aparece no rótulo");

  // 4. Continuar como morador abre o agendamento com Vidro marcado.
  await preencherConta(page, { nome: "Maria da Silva", email: "maria@exemplo.com", extra: "Amambaí" });
  assert.equal(await marcado(page, "Vidro"), true, "material escolhido na página inicial continua marcado");
  assert.equal(
    await page.inputValue("#bairro-coleta"),
    "Amambaí",
    "bairro do cadastro preenche o agendamento"
  );
  await semViolacoes(page, "agendamento");

  // Teclado no grupo de material.
  await page.getByRole("radio", { name: "Vidro" }).focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await marcado(page, "Metal"), true, "seta direita seleciona o próximo material");
  await page.keyboard.press("ArrowLeft");
  assert.equal(await marcado(page, "Vidro"), true);
  await page.keyboard.press("Tab");
  assert.equal(await focadoId(page), "quantidade", "Tab sai do grupo para o próximo campo");

  // 5. Primeira tentativa falha ao salvar: dados ficam, foco vai para o erro.
  await page.fill("#quantidade", "18");
  await page.fill("#data", "2030-05-10");
  await page.fill("#horario", "09:30");
  await page.fill("#endereco", "Rua das Hortênsias, 120");
  await page.evaluate(() => {
    window.__setItemOriginal = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new DOMException("cheio", "QuotaExceededError");
    };
  });
  const botaoAgendar = page.locator("form button[type=submit]");
  await botaoAgendar.click();
  await page.waitForTimeout(700);
  assert.match(await page.locator("#erro-agenda").innerText(), /Não foi possível salvar/);
  assert.equal(await focadoId(page), "erro-agenda", "o foco vai para a mensagem de erro");
  assert.equal((await botaoAgendar.innerText()).trim(), "Agendar coleta", "botão volta ao rótulo normal");
  assert.equal(await botaoAgendar.isDisabled(), false, "botão volta a ficar disponível");
  assert.equal(await marcado(page, "Vidro"), true, "material preservado");
  assert.equal(await page.inputValue("#data"), "2030-05-10", "data preservada");
  assert.equal(await page.inputValue("#horario"), "09:30", "horário preservado");
  assert.equal(await page.inputValue("#endereco"), "Rua das Hortênsias, 120", "endereço preservado");
  assert.equal(await page.inputValue("#quantidade"), "18", "estimativa preservada");

  await page.evaluate(() => {
    Storage.prototype.setItem = window.__setItemOriginal;
  });
  await botaoAgendar.click();
  await page.waitForTimeout(700);
  assert.match(await page.locator(".confirmacao").innerText(), /Coleta agendada/);
  assert.match(await page.locator(".meus-agendamentos li").first().innerText(), /Agendada/);
  await sair(page);

  // 6. Catador vê material, peso, bairro e horário (sem endereço), aceita e registra 17 kg.
  await navegar(page, /Início/);
  await page.getByRole("button", { name: "Entrar como catador" }).click();
  await page.waitForTimeout(450);
  await preencherConta(page, {
    perfil: "catador",
    nome: "João Pereira",
    email: "joao@exemplo.com",
    extra: "Cooperativa Recicla CG",
  });
  assert.equal((await page.locator("h1").innerText()).trim(), "Coletas pedidas");
  assert.match(await page.locator(".lede").innerText(), /Cooperativa Recicla CG/);
  const aberto = page.locator("#titulo-abertos + .lista-coletas > li").first();
  const textoAberto = await aberto.innerText();
  for (const trecho of [/Vidro/, /18 kg/, /Amambaí/, /09:30/]) assert.match(textoAberto, trecho);
  assert.doesNotMatch(textoAberto, /Hortênsias|Maria/, "pedido aberto não mostra endereço nem nome");
  await semViolacoes(page, "lista do catador");

  await aberto.getByRole("button", { name: "Aceitar coleta" }).click();
  await page.waitForTimeout(500);
  const aceita = page.locator("#titulo-aceitas + .lista-coletas > li").first();
  assert.match(await aceita.innerText(), /Rua das Hortênsias, 120/);

  await aceita.getByRole("button", { name: "Registrar peso" }).click();
  await page.waitForTimeout(300);
  assert.match(await aceita.locator(".campo-erro").innerText(), /Informe o peso/);
  assert.equal(await aceita.locator("input").getAttribute("aria-invalid"), "true");
  await aceita.locator("input").fill("17");
  await aceita.getByRole("button", { name: "Registrar peso" }).click();
  await page.waitForTimeout(500);
  assert.match(await page.locator(".retorno-acao").innerText(), /Peso registrado: 17 kg/);
  assert.match(await page.locator("#titulo-concluidas + .lista-coletas").innerText(), /Concluída/);
  await sair(page);

  // 7. O botão geral Entrar oferece os dois perfis; o morador vê a conclusão.
  await navegar(page, /Entrar/);
  assert.equal(await page.getByRole("radio", { name: "Sou catador(a)" }).count(), 1);
  await preencherConta(page, { nome: "Maria da Silva", email: "maria@exemplo.com" });
  const minha = await page.locator(".meus-agendamentos li").first().innerText();
  assert.match(minha, /Concluída/);
  assert.match(minha, /17 kg/);

  // 8. Painel público atualizado, sem nome nem endereço.
  await navegar(page, /Painel/);
  await page.waitForTimeout(800);
  const painel = await page.locator("main").innerText();
  assert.doesNotMatch(painel, /Maria|Hortênsias|João/, "painel não mostra nome nem endereço");
  assert.match(painel, /295\s*kg/, "total = 278 kg de demonstração + 17 kg registrados");
  assert.match(painel, /dados de demonstração/);
  assert.match(await page.locator(".tabela").innerText(), /Amambaí[\s\S]*Concluída/);
  await semViolacoes(page, "painel");

  assert.deepEqual(
    errosPagina.filter((m) => m !== "cheio"),
    [],
    "sem erros de JavaScript na página"
  );
  await contexto.close();
}

// Rotas por tela, desfazer/desistir, conferência de peso e demonstração.
async function cenarioExtras(browser, largura) {
  const contexto = await browser.newContext(largura);
  const page = await contexto.newPage();
  const errosPagina = [];
  page.on("pageerror", (e) => errosPagina.push(e.message));
  if (VUE_LOCAL) {
    await page.route("https://unpkg.com/**", (r) =>
      r.fulfill({ path: VUE_LOCAL, contentType: "application/javascript" })
    );
  }
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  const h1 = async () => (await page.locator("h1").innerText()).trim();

  // 0. Simulação de Como funciona: só avança por ação e não toca nos dados.
  const armazenamentoAntes = await page.evaluate(() => JSON.stringify({ ...localStorage }));
  const botaoSimulacao = page.locator(".simulacao button");
  await botaoSimulacao.click();
  assert.match(await page.locator(".simulacao-status").innerText(), /Etapa 1 de 3: Agendada/);
  await botaoSimulacao.focus();
  await page.keyboard.press("Enter");
  assert.match(await page.locator(".simulacao-status").innerText(), /Etapa 2 de 3: Aceita/);
  await page.keyboard.press("Enter");
  assert.match(await page.locator(".simulacao-status").innerText(), /Etapa 3 de 3: Concluída/);
  await page.waitForTimeout(400);
  assert.match(await page.locator(".simulacao-cartao").innerText(), /17 kg registrados/);
  assert.equal((await botaoSimulacao.innerText()).trim(), "Recomeçar");
  assert.equal(
    await page.evaluate(() => JSON.stringify({ ...localStorage })),
    armazenamentoAntes,
    "a simulação não grava nada"
  );
  await navegar(page, /Painel/);
  assert.match(await page.locator("main").innerText(), /278\s*kg/, "o painel não muda com a simulação");
  await navegar(page, /Início/);

  // 1. Cada tela tem endereço e título; recarregar e Voltar funcionam.
  await navegar(page, /Painel/);
  assert.match(page.url(), /#\/painel$/);
  assert.match(await page.title(), /^Painel de impacto/);
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  assert.equal(await h1(), "Painel de impacto", "recarregar mantém a tela");
  await navegar(page, /Agendar/);
  assert.match(await page.title(), /^Agendar coleta/);
  await page.goBack();
  await page.waitForTimeout(500);
  assert.equal(await h1(), "Painel de impacto", "Voltar retorna à tela anterior");
  await page.goBack();
  await page.waitForTimeout(500);
  assert.equal(await h1(), "Coleta de recicláveis em Campo Grande", "Voltar chega à Início");

  // 2. Dados reais já salvos no navegador (conta e coleta de outra pessoa).
  const real = {
    usuarios: [{ id: "r1", nome: "Bia Real", email: "bia@exemplo.com", perfil: "morador", bairro: "Centro" }],
    agendamentos: [
      {
        id: "r-1",
        usuarioId: "r1",
        nomeUsuario: "Bia Real",
        endereco: "Rua Verdadeira, 9",
        bairro: "Centro",
        data: "2030-06-01",
        horario: "10:00",
        material: "Metal",
        quantidade: 9,
        status: "agendada",
      },
    ],
  };
  await page.evaluate((r) => {
    localStorage.setItem("ecocoleta_usuarios", JSON.stringify(r.usuarios));
    localStorage.setItem("ecocoleta_agendamentos", JSON.stringify(r.agendamentos));
    localStorage.setItem("ecocoleta_sessao", JSON.stringify(r.usuarios[0]));
  }, real);
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  const reaisAntes = await page.evaluate(() => [
    localStorage.getItem("ecocoleta_usuarios"),
    localStorage.getItem("ecocoleta_agendamentos"),
  ]);

  // 3. Explorar como morador: dados fictícios, sem e-mail nem endereço próprios.
  await page.getByRole("button", { name: "Explorar como morador" }).click();
  await page.waitForTimeout(500);
  assert.match(await page.locator(".faixa-demo").innerText(), /Demonstração/);
  assert.equal(await h1(), "Agendar coleta");
  assert.match(await page.locator(".meus-agendamentos").innerText(), /12 kg/);

  // 4. Trocar para catador: só pedidos fictícios, nunca a coleta real.
  await page.getByRole("button", { name: "Ver como catador" }).click();
  await page.waitForTimeout(500);
  assert.equal(await h1(), "Coletas pedidas");
  const abertos = await page.locator("#titulo-abertos + .lista-coletas").innerText();
  assert.match(abertos, /Tiradentes/);
  assert.doesNotMatch(abertos, /Centro|Metal/, "a coleta real não aparece na demonstração");

  // 5. Aceitar e desfazer; desistir e desfazer.
  const cartaoVidro = () => page.locator(".lista-coletas > li", { hasText: "Vidro" }).first();
  await cartaoVidro().getByRole("button", { name: "Aceitar coleta" }).click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: "Desfazer" }).click();
  await page.waitForTimeout(400);
  assert.match(await page.locator("#retorno-coletas").innerText(), /Aceite desfeito/);
  assert.match(await page.locator("#titulo-abertos + .lista-coletas").innerText(), /Vidro/);

  await cartaoVidro().getByRole("button", { name: "Aceitar coleta" }).click();
  await page.waitForTimeout(400);
  await cartaoVidro().getByRole("button", { name: "Desistir desta coleta" }).click();
  await page.waitForTimeout(400);
  assert.match(await page.locator("#retorno-coletas").innerText(), /voltou para Pedidos abertos/);
  await page.getByRole("button", { name: "Desfazer" }).click();
  await page.waitForTimeout(400);
  assert.match(await page.locator("#titulo-aceitas + .lista-coletas").innerText(), /Vidro/);

  // 6. Recarregar conserva a demonstração e a coleta em andamento, sem duplicar exemplos.
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  assert.equal(await page.locator(".faixa-demo").count(), 1, "recarregar mantém a demonstração");
  assert.match(await page.locator("#titulo-aceitas + .lista-coletas").innerText(), /Vidro/);
  const idsDemo = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("ecocoleta_demo_agendamentos")).map((a) => a.id)
  );
  assert.deepEqual(idsDemo.sort(), ["demo-1", "demo-2", "demo-3"], "cada exemplo existe uma vez");

  // 7. Peso muito longe da estimativa pede confirmação; Corrigir volta ao campo.
  const aceita = page.locator("#titulo-aceitas + .lista-coletas > li").first();
  await aceita.locator("input").fill("60");
  await aceita.getByRole("button", { name: "Registrar peso" }).click();
  await page.waitForTimeout(400);
  assert.match(await aceita.locator(".confirmar-peso").innerText(), /Você digitou 60 kg/);
  await semViolacoes(page, "lista do catador na demonstração");
  await aceita.getByRole("button", { name: "Corrigir" }).click();
  await page.waitForTimeout(300);
  assert.equal(await focadoId(page), "peso-demo-2", "Corrigir volta ao campo de peso");
  await aceita.locator("input").fill("6.5");
  await aceita.getByRole("button", { name: "Registrar peso" }).click();
  await page.waitForTimeout(500);
  assert.match(await page.locator("#retorno-coletas").innerText(), /Peso registrado: 6.5 kg/);

  // 8. Sair da demonstração devolve a sessão real, com os dados reais intactos.
  await page.getByRole("button", { name: "Sair da demonstração" }).first().click();
  await page.waitForTimeout(500);
  assert.equal(await page.locator(".faixa-demo").count(), 0);
  assert.match(await page.locator(".nav-conta").innerText(), /Bia/);
  const reaisDepois = await page.evaluate(() => [
    localStorage.getItem("ecocoleta_usuarios"),
    localStorage.getItem("ecocoleta_agendamentos"),
  ]);
  assert.deepEqual(reaisDepois, reaisAntes, "contas e coletas reais preservadas");

  // 9. Voltar à demonstração reaproveita a sessão local.
  await navegar(page, /Início/);
  await page.getByRole("button", { name: "Explorar como catador" }).click();
  await page.waitForTimeout(500);
  assert.match(await page.locator("#titulo-concluidas + .lista-coletas").innerText(), /Vidro, 6.5 kg/);
  assert.equal(
    await page.evaluate(() => JSON.parse(localStorage.getItem("ecocoleta_demo_agendamentos")).length),
    3
  );
  await page.getByRole("button", { name: "Sair da demonstração" }).first().click();

  assert.deepEqual(errosPagina, [], "sem erros de JavaScript na página");
  await contexto.close();
}

const browser = await chromium.launch();
try {
  for (const largura of LARGURAS) {
    await cenario(browser, largura);
    console.log(`ok - fluxos principais e acessibilidade (${largura.nome})`);
    await cenarioExtras(browser, largura);
    console.log(`ok - rotas, desfazer, conferência de peso e demonstração (${largura.nome})`);
  }
} finally {
  await browser.close();
}
