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
