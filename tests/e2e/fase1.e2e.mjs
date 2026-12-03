// Teste de ponta a ponta da fase 1: fluxo do catador, falha ao salvar e painel sem dados pessoais.
// Uso: sirva a raiz do projeto (ex.: python3 -m http.server 8099) e rode
//   BASE_URL=http://localhost:8099/ node tests/e2e/fase1.e2e.mjs
// VUE_LOCAL=/caminho/vue.global.prod.js serve o Vue de um arquivo local quando não há acesso ao CDN.
import { chromium } from "playwright";
import assert from "node:assert/strict";

const BASE_URL = process.env.BASE_URL || "http://localhost:8099/";
const VUE_LOCAL = process.env.VUE_LOCAL;
const LARGURAS = [
  { nome: "celular", viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true },
  { nome: "desktop", viewport: { width: 1366, height: 850 } },
];

async function navegar(page, rotulo) {
  await page.locator(".navegacao a", { hasText: rotulo }).click();
  await page.waitForTimeout(450);
}

async function entrar(page, { perfil, nome, email, extra }) {
  await navegar(page, /Entrar/);
  if (perfil === "catador") await page.getByRole("radio", { name: "Sou catador(a)" }).click();
  await page.fill("#nome", nome);
  await page.fill("#email", email);
  if (extra) await page.fill(perfil === "catador" ? "#cooperativa" : "#bairro", extra);
  await page.getByRole("button", { name: /Continuar como/ }).click();
  await page.waitForTimeout(1100);
}

async function sair(page) {
  await page.locator(".nav-conta").click();
  await page.waitForTimeout(450);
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

  // 1. Morador agenda; a primeira tentativa falha ao salvar.
  await entrar(page, {
    perfil: "morador",
    nome: "Maria da Silva",
    email: "maria@exemplo.com",
    extra: "Amambaí",
  });
  assert.equal(
    await page.inputValue("#bairro-coleta"),
    "Amambaí",
    "bairro do cadastro preenche o agendamento"
  );
  await page.getByRole("radio", { name: "Plástico" }).click();
  await page.fill("#data", "2030-05-10");
  await page.fill("#horario", "09:30");
  await page.fill("#endereco", "Rua das Hortênsias, 120");
  await page.fill("#quantidade", "18");

  await page.evaluate(() => {
    window.__setItemOriginal = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new DOMException("cheio", "QuotaExceededError");
    };
  });
  const botaoAgendar = page.locator("form button[type=submit]");
  await botaoAgendar.click();
  await page.waitForTimeout(700);
  assert.match(await page.locator(".erro[role=alert]").innerText(), /Não foi possível salvar/);
  assert.equal((await botaoAgendar.innerText()).trim(), "Agendar coleta", "botão volta ao rótulo normal");
  assert.equal(await botaoAgendar.isDisabled(), false, "botão volta a ficar disponível");
  assert.equal(await page.inputValue("#endereco"), "Rua das Hortênsias, 120", "dados preservados");

  await page.evaluate(() => {
    Storage.prototype.setItem = window.__setItemOriginal;
  });
  await botaoAgendar.click();
  await page.waitForTimeout(700);
  assert.match(await page.locator(".confirmacao").innerText(), /Coleta agendada/);
  assert.match(await page.locator(".meus-agendamentos li").first().innerText(), /Agendada/);
  await sair(page);

  // 2. Catador vê o pedido sem endereço, aceita e registra o peso.
  await entrar(page, {
    perfil: "catador",
    nome: "João Pereira",
    email: "joao@exemplo.com",
    extra: "Cooperativa Recicla CG",
  });
  assert.equal((await page.locator("h1").innerText()).trim(), "Coletas pedidas");
  assert.match(await page.locator(".lede").innerText(), /Cooperativa Recicla CG/);
  const aberto = page.locator("#titulo-abertos + .lista-coletas li").first();
  const textoAberto = await aberto.innerText();
  assert.match(textoAberto, /Amambaí/);
  assert.doesNotMatch(textoAberto, /Hortênsias|Maria/, "pedido aberto não mostra endereço nem nome");

  await aberto.getByRole("button", { name: "Aceitar coleta" }).click();
  await page.waitForTimeout(400);
  const aceita = page.locator("#titulo-aceitas + .lista-coletas li").first();
  assert.match(await aceita.innerText(), /Rua das Hortênsias, 120/);

  await aceita.getByRole("button", { name: "Registrar peso" }).click();
  await page.waitForTimeout(300);
  assert.match(await aceita.locator(".campo-erro").innerText(), /Informe o peso/);
  assert.equal(await aceita.locator("input").getAttribute("aria-invalid"), "true");

  await aceita.locator("input").fill("17");
  await aceita.getByRole("button", { name: "Registrar peso" }).click();
  await page.waitForTimeout(400);
  assert.match(await page.locator(".retorno-acao").innerText(), /Peso registrado: 17 kg/);
  assert.match(await page.locator("#titulo-concluidas + .lista-coletas").innerText(), /Concluída/);
  await sair(page);

  // 3. Morador vê a situação mudar.
  await entrar(page, { perfil: "morador", nome: "Maria da Silva", email: "maria@exemplo.com" });
  const minha = await page.locator(".meus-agendamentos li").first().innerText();
  assert.match(minha, /Concluída/);
  assert.match(minha, /17 kg/);

  // 4. Painel público: só totais, bairro e material.
  await navegar(page, /Painel/);
  await page.waitForTimeout(600);
  const painel = await page.locator("main").innerText();
  assert.doesNotMatch(painel, /Maria|Hortênsias|João/, "painel não mostra nome nem endereço");
  assert.match(painel, /295\s*kg/, "total = 278 kg de demonstração + 17 kg registrados");
  assert.match(await page.locator(".tabela").innerText(), /Amambaí[\s\S]*Concluída/);

  assert.deepEqual(
    errosPagina.filter((m) => m !== "cheio"),
    [],
    "sem erros de JavaScript na página"
  );
  await contexto.close();
}

const browser = await chromium.launch();
try {
  for (const largura of LARGURAS) {
    await cenario(browser, largura);
    console.log(`ok - fase 1 (${largura.nome})`);
  }
} finally {
  await browser.close();
}
