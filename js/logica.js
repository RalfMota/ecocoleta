// Funções puras usadas por app.js. Ficam aqui para permitir teste unitário com
// Vitest, sem depender do DOM, do Vue ou do localStorage.

export function calcularTotalReciclado(agendamentos, materiaisExemplo) {
  const registrado = agendamentos.reduce((soma, ag) => soma + Number(ag.quantidade || 0), 0);
  const base = materiaisExemplo.reduce((soma, m) => soma + m.kg, 0);
  return registrado + base;
}

export function ordenarAgendamentos(agendamentos) {
  return [...agendamentos].sort((a, b) => (a.data < b.data ? 1 : -1));
}

export function filtrarAgendamentosDoUsuario(agendamentos, usuarioId) {
  if (!usuarioId) return [];
  return ordenarAgendamentos(agendamentos.filter((ag) => ag.usuarioId === usuarioId));
}

export function calcularVolumePorMaterial(agendamentos) {
  const totais = {};
  agendamentos.forEach((ag) => {
    totais[ag.material] = (totais[ag.material] || 0) + Number(ag.quantidade || 0);
  });
  const maior = Math.max(1, ...Object.values(totais));
  return Object.entries(totais).map(([material, kg]) => ({
    material,
    kg,
    percentual: Math.round((kg / maior) * 100),
  }));
}

export function calcularMaterialPrincipal(volumePorMaterial) {
  if (!volumePorMaterial.length) return "—";
  return volumePorMaterial.reduce((a, b) => (b.kg > a.kg ? b : a)).material;
}

export function formatarData(iso) {
  if (!iso) return "";
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

// ---------- Ciclo de vida da coleta ----------
// agendada (morador pediu) -> aceita (um catador assumiu) -> concluida (peso registrado).
// cancelada fica reservada para o cancelamento pelo morador.

export const SITUACOES = {
  agendada: "Agendada",
  aceita: "Aceita",
  concluida: "Concluída",
  cancelada: "Cancelada",
};

// Coletas salvas antes do ciclo de vida não têm situação nem bairro.
export function normalizarAgendamento(ag) {
  return { ...ag, status: ag.status || "agendada", bairro: ag.bairro || "" };
}

function ordenarPorProximaData(lista) {
  return [...lista].sort((a, b) => {
    const chaveA = `${a.data || ""} ${a.horario || ""}`;
    const chaveB = `${b.data || ""} ${b.horario || ""}`;
    return chaveA < chaveB ? -1 : chaveA > chaveB ? 1 : 0;
  });
}

// Pedidos que ainda não têm catador, do mais próximo para o mais distante.
export function listarPedidosAbertos(agendamentos) {
  return ordenarPorProximaData(agendamentos.filter((ag) => ag.status === "agendada"));
}

export function listarColetasDoCatador(agendamentos, catadorId, status) {
  if (!catadorId) return [];
  return ordenarPorProximaData(
    agendamentos.filter((ag) => ag.catadorId === catadorId && ag.status === status)
  );
}

export function aceitarColeta(ag, catador) {
  if (ag.status !== "agendada") {
    throw new Error("Esta coleta já foi aceita por outro catador ou não está mais disponível.");
  }
  return {
    ...ag,
    status: "aceita",
    catadorId: catador.id,
    nomeCatador: catador.nome,
    cooperativa: catador.cooperativa || "",
  };
}

// Devolve a mensagem de erro do campo de peso, ou "" quando o valor é válido.
export function validarPeso(valor) {
  if (valor === "" || valor === null || valor === undefined) return "Informe o peso em quilos.";
  const numero = Number(valor);
  if (!Number.isFinite(numero) || numero <= 0) return "O peso precisa ser maior que zero.";
  if (numero > 5000) return "Confira o peso: o máximo aceito é 5000 kg.";
  return "";
}

export function registrarPeso(ag, catadorId, peso) {
  if (ag.status !== "aceita" || ag.catadorId !== catadorId) {
    throw new Error("Só o catador que aceitou a coleta pode registrar o peso.");
  }
  const erro = validarPeso(peso);
  if (erro) throw new Error(erro);
  return { ...ag, status: "concluida", pesoReal: Number(peso) };
}

// Só coletas concluídas entram no volume reciclado, com o peso registrado.
export function listarColetasConcluidas(agendamentos) {
  return agendamentos
    .filter((ag) => ag.status === "concluida")
    .map((ag) => ({ ...ag, quantidade: ag.pesoReal }));
}

// O painel é público: nenhuma informação que identifique o morador.
export function paraPainelPublico(ag) {
  return {
    id: ag.id,
    data: ag.data,
    material: ag.material,
    quantidade: ag.status === "concluida" ? ag.pesoReal : ag.quantidade,
    pesoConfirmado: ag.status === "concluida",
    bairro: ag.bairro,
    status: ag.status,
  };
}

// Participação de cada material no total, do maior para o menor. As
// porcentagens são inteiras e somam 100 (método dos maiores restos).
export function calcularParticipacao(volumePorMaterial) {
  const total = volumePorMaterial.reduce((soma, item) => soma + item.kg, 0);
  if (!total) return [];
  const partes = [...volumePorMaterial]
    .sort((a, b) => b.kg - a.kg)
    .map((item) => {
      const exato = (item.kg / total) * 100;
      return { material: item.material, kg: item.kg, participacao: Math.floor(exato), resto: exato % 1 };
    });
  let faltam = 100 - partes.reduce((soma, p) => soma + p.participacao, 0);
  [...partes]
    .sort((a, b) => b.resto - a.resto)
    .forEach((p) => {
      if (faltam > 0) {
        p.participacao += 1;
        faltam -= 1;
      }
    });
  return partes.map(({ material, kg, participacao }) => ({ material, kg, participacao }));
}

// Data curta para o cartão de pedido: "sex., 10/05". Monta a data no fuso local
// (new Date("AAAA-MM-DD") seria UTC e poderia cair no dia anterior).
export function formatarDataCurta(iso) {
  if (!iso) return "";
  const [ano, mes, dia] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" }).format(
    new Date(ano, mes - 1, dia)
  );
}

// Desistência ou desfazer do aceite: a coleta volta a ser um pedido aberto.
export function devolverColeta(ag, catadorId) {
  if (ag.status !== "aceita" || ag.catadorId !== catadorId) {
    throw new Error("Só o catador que aceitou pode desistir desta coleta.");
  }
  // eslint-disable-next-line no-unused-vars
  const { catadorId: _c, nomeCatador: _n, cooperativa: _o, ...resto } = ag;
  return { ...resto, status: "agendada" };
}

// Peso muito longe da estimativa (mais de 3 vezes ou menos de um terço)
// costuma ser erro de digitação: pede confirmação antes de concluir.
export function pesoForaDoEsperado(peso, estimado) {
  const p = Number(peso);
  const e = Number(estimado);
  if (!Number.isFinite(p) || !Number.isFinite(e) || e <= 0) return false;
  return p > e * 3 || p < e / 3;
}

// ---------- Rotas por tela (hash, para funcionar no GitHub Pages) ----------

export const ROTAS = {
  home: "#/",
  conta: "#/conta",
  agendamento: "#/agendar",
  coletas: "#/coletas",
  painel: "#/painel",
};

const TITULOS = {
  home: "EcoColeta Solidária: agende a coleta do seu reciclável em Campo Grande",
  conta: "Entrar ou criar conta | EcoColeta Solidária",
  agendamento: "Agendar coleta | EcoColeta Solidária",
  coletas: "Coletas pedidas | EcoColeta Solidária",
  painel: "Painel de impacto | EcoColeta Solidária",
};

// Devolve a tela de um hash, ou null quando o hash não é uma rota
// (por exemplo, "#conteudo" do link de pular para o conteúdo).
export function telaDaRota(hash) {
  if (!hash || hash === "#" || hash === "#/") return hash ? "home" : null;
  const tela = Object.keys(ROTAS).find((t) => ROTAS[t] === hash);
  return tela || null;
}

export function tituloDaTela(tela) {
  return TITULOS[tela] || TITULOS.home;
}

// ---------- Modo demonstração (portfólio) ----------
// Perfis e pedidos fictícios com ids fixos: criados uma única vez e
// guardados em chaves próprias, sem tocar nas contas reais do navegador.

export const DEMO_MORADOR = {
  id: "demo-morador",
  nome: "Ana Lima (demonstração)",
  email: "ana@exemplo.invalid",
  perfil: "morador",
  bairro: "Amambaí",
};

export const DEMO_CATADOR = {
  id: "demo-catador",
  nome: "José Souza (demonstração)",
  email: "jose@exemplo.invalid",
  perfil: "catador",
  cooperativa: "Cooperativa de exemplo",
};

export function criarDadosDemonstracao() {
  return [
    {
      id: "demo-1",
      usuarioId: DEMO_MORADOR.id,
      nomeUsuario: DEMO_MORADOR.nome,
      endereco: "Rua de Exemplo, 100",
      bairro: "Amambaí",
      data: "2030-05-10",
      horario: "09:30",
      material: "Plástico",
      quantidade: 12,
      status: "agendada",
    },
    {
      id: "demo-2",
      usuarioId: "demo-vizinho",
      nomeUsuario: "Carla Dias (demonstração)",
      endereco: "Avenida Fictícia, 250",
      bairro: "Tiradentes",
      data: "2030-05-11",
      horario: "14:00",
      material: "Vidro",
      quantidade: 6,
      status: "agendada",
    },
    {
      id: "demo-3",
      usuarioId: "demo-vizinho",
      nomeUsuario: "Carla Dias (demonstração)",
      endereco: "Avenida Fictícia, 250",
      bairro: "Tiradentes",
      data: "2030-04-20",
      horario: "08:00",
      material: "Papel e papelão",
      quantidade: 20,
      status: "concluida",
      pesoReal: 22,
      catadorId: DEMO_CATADOR.id,
      nomeCatador: DEMO_CATADOR.nome,
      cooperativa: DEMO_CATADOR.cooperativa,
    },
  ];
}
