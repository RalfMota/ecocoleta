import { describe, it, expect } from "vitest";
import {
  calcularTotalReciclado,
  ordenarAgendamentos,
  filtrarAgendamentosDoUsuario,
  calcularVolumePorMaterial,
  calcularMaterialPrincipal,
  formatarData,
  normalizarAgendamento,
  listarPedidosAbertos,
  listarColetasDoCatador,
  aceitarColeta,
  validarPeso,
  registrarPeso,
  listarColetasConcluidas,
  paraPainelPublico,
  calcularParticipacao,
  formatarDataCurta,
  devolverColeta,
  pesoForaDoEsperado,
  telaDaRota,
  tituloDaTela,
  ROTAS,
  criarDadosDemonstracao,
  DEMO_MORADOR,
  DEMO_CATADOR,
} from "../js/logica.js";

const materiaisExemplo = [
  { nome: "Papel e papelão", kg: 128 },
  { nome: "Plástico", kg: 96 },
  { nome: "Vidro", kg: 54 },
];

describe("calcularTotalReciclado", () => {
  it("soma o volume base dos materiais de exemplo com os agendamentos registrados", () => {
    const agendamentos = [{ quantidade: 12 }, { quantidade: 8.5 }, { quantidade: 5 }];
    // base = 128 + 96 + 54 = 278; registrado = 25.5
    expect(calcularTotalReciclado(agendamentos, materiaisExemplo)).toBe(303.5);
  });

  it("ignora quantidade ausente/undefined sem lançar erro", () => {
    const agendamentos = [{ quantidade: 10 }, {}];
    expect(calcularTotalReciclado(agendamentos, materiaisExemplo)).toBe(288);
  });

  it("retorna apenas a base quando não há agendamentos", () => {
    expect(calcularTotalReciclado([], materiaisExemplo)).toBe(278);
  });
});

describe("ordenarAgendamentos", () => {
  it("ordena do mais recente para o mais antigo por data", () => {
    const agendamentos = [
      { id: "a", data: "2026-11-01" },
      { id: "b", data: "2026-11-10" },
      { id: "c", data: "2026-11-05" },
    ];
    const ordenado = ordenarAgendamentos(agendamentos);
    expect(ordenado.map((a) => a.id)).toEqual(["b", "c", "a"]);
  });

  it("não modifica o array original (imutabilidade)", () => {
    const agendamentos = [
      { id: "a", data: "2026-11-01" },
      { id: "b", data: "2026-11-10" },
    ];
    const copiaAntes = [...agendamentos];
    ordenarAgendamentos(agendamentos);
    expect(agendamentos).toEqual(copiaAntes);
  });
});

describe("filtrarAgendamentosDoUsuario", () => {
  const agendamentos = [
    { id: "1", usuarioId: "u1", data: "2026-11-01" },
    { id: "2", usuarioId: "u2", data: "2026-11-02" },
    { id: "3", usuarioId: "u1", data: "2026-11-05" },
  ];

  it("retorna somente os agendamentos do usuário informado, ordenados", () => {
    const resultado = filtrarAgendamentosDoUsuario(agendamentos, "u1");
    expect(resultado.map((a) => a.id)).toEqual(["3", "1"]);
  });

  it("retorna lista vazia quando não há usuário logado", () => {
    expect(filtrarAgendamentosDoUsuario(agendamentos, null)).toEqual([]);
    expect(filtrarAgendamentosDoUsuario(agendamentos, undefined)).toEqual([]);
  });
});

describe("calcularVolumePorMaterial / calcularMaterialPrincipal", () => {
  it("agrupa por material e calcula o percentual relativo ao maior volume", () => {
    const agendamentos = [
      { material: "Papel e papelão", quantidade: 20 },
      { material: "Plástico", quantidade: 10 },
      { material: "Papel e papelão", quantidade: 5 },
    ];
    const volumes = calcularVolumePorMaterial(agendamentos);
    const papel = volumes.find((v) => v.material === "Papel e papelão");
    const plastico = volumes.find((v) => v.material === "Plástico");

    expect(papel.kg).toBe(25);
    expect(papel.percentual).toBe(100);
    expect(plastico.kg).toBe(10);
    expect(plastico.percentual).toBe(40);
  });

  it("identifica o material com maior volume como principal", () => {
    const volumes = calcularVolumePorMaterial([
      { material: "Vidro", quantidade: 3 },
      { material: "Metal", quantidade: 30 },
    ]);
    expect(calcularMaterialPrincipal(volumes)).toBe("Metal");
  });

  it("retorna travessão quando não há nenhum agendamento", () => {
    expect(calcularMaterialPrincipal(calcularVolumePorMaterial([]))).toBe("—");
  });
});

describe("formatarData", () => {
  it("converte ISO (AAAA-MM-DD) para formato brasileiro (DD/MM/AAAA)", () => {
    expect(formatarData("2026-11-10")).toBe("10/11/2026");
  });

  it("retorna string vazia quando a data não é informada", () => {
    expect(formatarData("")).toBe("");
    expect(formatarData(null)).toBe("");
  });
});

// ---------- Ciclo de vida da coleta (fase 1) ----------

const catador = { id: "c1", nome: "João Pereira", cooperativa: "Cooperativa Recicla CG" };
const pedido = {
  id: "a1",
  usuarioId: "m1",
  nomeUsuario: "Maria da Silva",
  endereco: "Rua das Hortênsias, 120",
  bairro: "Amambaí",
  data: "2030-05-10",
  horario: "09:30",
  material: "Plástico",
  quantidade: 18,
  status: "agendada",
};

describe("normalizarAgendamento", () => {
  it("dá situação agendada e bairro vazio a coletas salvas antes do ciclo de vida", () => {
    expect(normalizarAgendamento({ id: "x" })).toEqual({ id: "x", status: "agendada", bairro: "" });
  });

  it("mantém a situação já registrada", () => {
    expect(normalizarAgendamento({ status: "concluida" }).status).toBe("concluida");
  });
});

describe("listarPedidosAbertos", () => {
  it("lista só as agendadas, da data mais próxima para a mais distante", () => {
    const lista = [
      { id: "b", status: "agendada", data: "2030-06-01", horario: "08:00" },
      { id: "c", status: "aceita", data: "2030-05-01", horario: "08:00" },
      { id: "a", status: "agendada", data: "2030-05-20", horario: "10:00" },
    ];
    expect(listarPedidosAbertos(lista).map((ag) => ag.id)).toEqual(["a", "b"]);
  });
});

describe("listarColetasDoCatador", () => {
  it("filtra pelo catador e pela situação", () => {
    const lista = [
      { id: "1", catadorId: "c1", status: "aceita", data: "2030-01-02" },
      { id: "2", catadorId: "c2", status: "aceita", data: "2030-01-01" },
      { id: "3", catadorId: "c1", status: "concluida", data: "2030-01-01" },
    ];
    expect(listarColetasDoCatador(lista, "c1", "aceita").map((ag) => ag.id)).toEqual(["1"]);
    expect(listarColetasDoCatador(lista, null, "aceita")).toEqual([]);
  });
});

describe("aceitarColeta", () => {
  it("marca como aceita e guarda quem aceitou, sem alterar o original", () => {
    const aceita = aceitarColeta(pedido, catador);
    expect(aceita).toMatchObject({
      status: "aceita",
      catadorId: "c1",
      nomeCatador: "João Pereira",
      cooperativa: "Cooperativa Recicla CG",
    });
    expect(pedido.status).toBe("agendada");
  });

  it("recusa coleta que já tem catador", () => {
    const aceita = aceitarColeta(pedido, catador);
    expect(() => aceitarColeta(aceita, { id: "c2", nome: "Ana" })).toThrow(/já foi aceita/);
  });
});

describe("validarPeso", () => {
  it("aceita número positivo", () => {
    expect(validarPeso("17.5")).toBe("");
  });

  it("explica o problema quando o valor é inválido", () => {
    expect(validarPeso("")).toBe("Informe o peso em quilos.");
    expect(validarPeso(0)).toBe("O peso precisa ser maior que zero.");
    expect(validarPeso("abc")).toBe("O peso precisa ser maior que zero.");
    expect(validarPeso(6000)).toMatch(/máximo/);
  });
});

describe("registrarPeso", () => {
  it("conclui a coleta com o peso registrado", () => {
    const concluida = registrarPeso(aceitarColeta(pedido, catador), "c1", "17");
    expect(concluida).toMatchObject({ status: "concluida", pesoReal: 17 });
  });

  it("só o catador que aceitou pode registrar", () => {
    const aceita = aceitarColeta(pedido, catador);
    expect(() => registrarPeso(aceita, "c2", 10)).toThrow(/catador que aceitou/);
    expect(() => registrarPeso(pedido, "c1", 10)).toThrow(/catador que aceitou/);
  });

  it("recusa peso inválido", () => {
    expect(() => registrarPeso(aceitarColeta(pedido, catador), "c1", -3)).toThrow(/maior que zero/);
  });
});

describe("listarColetasConcluidas", () => {
  it("usa o peso registrado como quantidade e ignora as não concluídas", () => {
    const lista = [
      { id: "1", status: "concluida", quantidade: 20, pesoReal: 17 },
      { id: "2", status: "aceita", quantidade: 30 },
    ];
    expect(listarColetasConcluidas(lista)).toEqual([
      { id: "1", status: "concluida", quantidade: 17, pesoReal: 17 },
    ]);
  });

  it("deixa o total reciclado igual à base quando nada foi concluído", () => {
    expect(calcularTotalReciclado(listarColetasConcluidas([pedido]), materiaisExemplo)).toBe(278);
  });
});

describe("paraPainelPublico", () => {
  it("não expõe nome, endereço nem identificadores de pessoas", () => {
    const publico = paraPainelPublico(registrarPeso(aceitarColeta(pedido, catador), "c1", 17));
    expect(publico).toEqual({
      id: "a1",
      data: "2030-05-10",
      material: "Plástico",
      quantidade: 17,
      pesoConfirmado: true,
      bairro: "Amambaí",
      status: "concluida",
    });
    const texto = JSON.stringify(publico);
    expect(texto).not.toMatch(/Maria|Hortênsias|João|m1|c1/);
  });

  it("mostra a quantidade estimada enquanto a coleta não foi concluída", () => {
    expect(paraPainelPublico(pedido)).toMatchObject({ quantidade: 18, pesoConfirmado: false });
  });
});

describe("calcularParticipacao", () => {
  it("ordena do maior para o menor e as porcentagens somam 100", () => {
    const partes = calcularParticipacao([
      { material: "Vidro", kg: 54 },
      { material: "Papel e papelão", kg: 139 },
      { material: "Plástico", kg: 96 },
    ]);
    expect(partes.map((p) => p.material)).toEqual(["Papel e papelão", "Plástico", "Vidro"]);
    expect(partes.map((p) => p.participacao)).toEqual([48, 33, 19]);
    expect(partes.reduce((s, p) => s + p.participacao, 0)).toBe(100);
  });

  it("devolve lista vazia quando não há volume", () => {
    expect(calcularParticipacao([])).toEqual([]);
  });
});

describe("formatarDataCurta", () => {
  it("mostra dia da semana, dia e mês no fuso local", () => {
    expect(formatarDataCurta("2030-05-10")).toBe("sex., 10/05");
    expect(formatarDataCurta("2026-12-05")).toBe("sáb., 05/12");
  });

  it("devolve texto vazio sem data", () => {
    expect(formatarDataCurta("")).toBe("");
  });
});

describe("devolverColeta", () => {
  it("volta a coleta para agendada e apaga quem tinha aceitado", () => {
    const devolvida = devolverColeta(aceitarColeta(pedido, catador), "c1");
    expect(devolvida.status).toBe("agendada");
    expect(devolvida).not.toHaveProperty("catadorId");
    expect(devolvida).not.toHaveProperty("nomeCatador");
    expect(devolvida.endereco).toBe(pedido.endereco);
  });

  it("só o catador que aceitou pode devolver", () => {
    expect(() => devolverColeta(aceitarColeta(pedido, catador), "c2")).toThrow(/catador que aceitou/);
    expect(() => devolverColeta(pedido, "c1")).toThrow(/catador que aceitou/);
  });
});

describe("pesoForaDoEsperado", () => {
  it("aponta peso acima de 3 vezes ou abaixo de um terço da estimativa", () => {
    expect(pesoForaDoEsperado(180, 18)).toBe(true);
    expect(pesoForaDoEsperado(5, 18)).toBe(true);
    expect(pesoForaDoEsperado(17, 18)).toBe(false);
    expect(pesoForaDoEsperado(54, 18)).toBe(false);
  });

  it("não reclama sem estimativa válida", () => {
    expect(pesoForaDoEsperado(10, 0)).toBe(false);
    expect(pesoForaDoEsperado(10, undefined)).toBe(false);
  });
});

describe("rotas", () => {
  it("traduz o hash em tela e ignora âncoras que não são rotas", () => {
    expect(telaDaRota("#/painel")).toBe("painel");
    expect(telaDaRota(ROTAS.agendamento)).toBe("agendamento");
    expect(telaDaRota("#/")).toBe("home");
    expect(telaDaRota("")).toBe(null);
    expect(telaDaRota("#conteudo")).toBe(null);
  });

  it("dá um título próprio a cada tela", () => {
    expect(tituloDaTela("painel")).toMatch(/^Painel de impacto/);
    expect(tituloDaTela("agendamento")).toMatch(/^Agendar coleta/);
  });
});

describe("criarDadosDemonstracao", () => {
  it("gera pedidos fictícios com ids fixos e sem dados reais", () => {
    const a = criarDadosDemonstracao();
    const b = criarDadosDemonstracao();
    expect(a.map((x) => x.id)).toEqual(b.map((x) => x.id));
    expect(a.every((x) => x.id.startsWith("demo-"))).toBe(true);
    expect(JSON.stringify(a)).toMatch(/demonstração/);
    expect(DEMO_MORADOR.perfil).toBe("morador");
    expect(DEMO_CATADOR.perfil).toBe("catador");
  });
});
