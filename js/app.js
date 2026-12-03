import {
  calcularTotalReciclado,
  ordenarAgendamentos,
  filtrarAgendamentosDoUsuario,
  calcularVolumePorMaterial,
  calcularMaterialPrincipal,
  calcularParticipacao,
  formatarData as formatarDataLogica,
  formatarDataCurta,
  SITUACOES,
  normalizarAgendamento,
  listarPedidosAbertos,
  listarColetasDoCatador,
  aceitarColeta,
  validarPeso,
  registrarPeso,
  listarColetasConcluidas,
  paraPainelPublico,
  devolverColeta,
  pesoForaDoEsperado,
  ROTAS,
  telaDaRota,
  tituloDaTela,
  criarDadosDemonstracao,
  DEMO_MORADOR,
  DEMO_CATADOR,
} from "./logica.js";

const { createApp, nextTick } = Vue;

// Contas e coletas reais ficam em ecocoleta_*; a demonstração usa
// ecocoleta_demo_*, então entrar e sair dela nunca mexe nos dados reais.
// O modo atual fica na sessão da aba: recarregar mantém a demonstração.
const CHAVE_MODO_DEMO = "ecocoleta_modo_demo";

function chaveDe(nome, demo) {
  return (demo ? "ecocoleta_demo_" : "ecocoleta_") + nome;
}

function demoAtiva() {
  try {
    return sessionStorage.getItem(CHAVE_MODO_DEMO) === "1";
  } catch {
    return false;
  }
}

function carregar(chave, padrao) {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto ? JSON.parse(bruto) : padrao;
  } catch (erro) {
    console.error("Falha ao ler", chave, erro);
    return padrao;
  }
}

// Devolve false quando o navegador recusa a gravação (armazenamento cheio,
// modo privado restrito). Quem chama decide como avisar a pessoa.
function salvar(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch (erro) {
    console.error("Falha ao salvar", chave, erro);
    return false;
  }
}

const ERRO_SALVAR = "Não foi possível salvar neste navegador. O armazenamento pode estar cheio ou bloqueado.";

function reduzirMovimento() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// Data de hoje no fuso do usuário (toISOString usaria UTC e, à noite no Brasil,
// já devolveria o dia seguinte, impedindo agendar para hoje).
function hojeLocal() {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

// As cores de cada material ficam no CSS (variáveis --mat-*), com valores
// próprios para o modo claro e o escuro.
const SLUG_MATERIAL = {
  "Papel e papelão": "papel",
  Plástico: "plastico",
  Vidro: "vidro",
  Metal: "metal",
  Misto: "misto",
};

const CHAVE_TEMA = "ecocoleta_tema";
const preferenciaEscura = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

// A barra do navegador no celular acompanha o tema escolhido.
function aplicarCorDoNavegador(tema) {
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute("content", tema === "escuro" ? "#18231f" : "#ffffff");
  });
}

function temaInicial() {
  const salvo = document.documentElement.dataset.tema;
  if (salvo === "claro" || salvo === "escuro") return salvo;
  return preferenciaEscura && preferenciaEscura.matches ? "escuro" : "claro";
}

const app = createApp({
  data() {
    const demo = demoAtiva();
    return {
      view: telaDaRota(window.location.hash) || "home",
      tema: temaInicial(),
      modoDemo: demo,

      usuarios: carregar(chaveDe("usuarios", demo), []),
      usuarioAtual: carregar(chaveDe("sessao", demo), null),
      agendamentos: carregar(chaveDe("agendamentos", demo), []).map(normalizarAgendamento),

      perfilForm: "morador",
      formConta: { nome: "", email: "", cooperativa: "", bairro: "" },
      mensagemConta: "",
      erroConta: "",
      enviandoConta: false,

      formAgenda: { data: "", horario: "", endereco: "", bairro: "", material: "", quantidade: null },
      mensagemAgenda: "",
      erroAgenda: "",
      erroMaterial: "",
      enviandoAgenda: false,
      novoId: null,

      // Tela do catador
      mensagemColetas: "",
      erroColetas: "",
      pesos: {},
      errosPeso: {},
      pesosAConfirmar: {},
      // Última ação desfazível na tela do catador: { tipo: "aceite" | "desistencia", id }
      ultimaAcao: null,
      temporizadorDesfazer: null,
      situacoes: SITUACOES,
      parteAtiva: null,

      // Simulação de "Como funciona": só na tela, independente das contas,
      // das coletas salvas e do painel. null = ainda não iniciada.
      etapaSimulacao: null,
      etapasSimulacao: [
        {
          situacao: "agendada",
          rotulo: "Agendada",
          texto: "A moradora criou o pedido com material, quantidade estimada, dia e horário.",
        },
        {
          situacao: "aceita",
          rotulo: "Aceita",
          texto: "Um catador aceitou o pedido e passou a ver o endereço completo.",
        },
        {
          situacao: "concluida",
          rotulo: "Concluída",
          texto: "Na coleta, o catador pesou o material e registrou 17 kg.",
        },
      ],
      dicaX: 0,

      // Dados de demonstração que compõem o total do painel (rotulados na interface).
      materiaisExemplo: [
        { nome: "Papel e papelão", kg: 128 },
        { nome: "Plástico", kg: 96 },
        { nome: "Vidro", kg: 54 },
      ],

      // Cores seguem o padrão da coleta seletiva brasileira (Resolução CONAMA 275/2001).
      tiposMaterial: [
        {
          nome: "Papel e papelão",
          dica: "Jornais, caixas e revistas",
          icone:
            '<path d="M6 3.5h9l3 3V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20V4a.5.5 0 0 1 .5-.5Z"></path><path d="M15 3.5V7h3"></path><path d="M9 12h6M9 15.5h6"></path>',
        },
        {
          nome: "Plástico",
          dica: "Garrafas, potes e embalagens",
          icone:
            '<path d="M10 2.5h4v3.2l1.3 1.6c.5.6.7 1.3.7 2V19a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9.3c0-.7.2-1.4.7-2L10 5.7V2.5Z"></path><path d="M8.7 13h6.6"></path>',
        },
        {
          nome: "Vidro",
          dica: "Garrafas, potes e frascos",
          icone:
            '<path d="M9 2.5h6l.8 5.5c.3 2 .2 4-1.2 5.4-.8.8-1.1 1.4-1.1 2.6v3.5a1.5 1.5 0 0 1-1.5 1.5h0A1.5 1.5 0 0 1 10.5 19.5V16c0-1.2-.3-1.8-1.1-2.6-1.4-1.4-1.5-3.4-1.2-5.4L9 2.5Z"></path>',
        },
        {
          nome: "Metal",
          dica: "Latas, tampas e fios",
          icone:
            '<ellipse cx="12" cy="6" rx="6" ry="2.4"></ellipse><path d="M6 6v12c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4V6"></path><path d="M6 12c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4"></path>',
        },
        {
          nome: "Misto",
          dica: "Vários materiais juntos",
          icone:
            '<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="1.4"></rect><rect x="13" y="3.5" width="7.5" height="7.5" rx="1.4"></rect><rect x="3.5" y="13" width="7.5" height="7.5" rx="1.4"></rect><rect x="13" y="13" width="7.5" height="7.5" rx="1.4"></rect>',
        },
      ],
    };
  },

  computed: {
    hoje() {
      return hojeLocal();
    },

    materialSelecionado() {
      return this.tiposMaterial.find((m) => m.nome === this.formAgenda.material) || null;
    },

    baseDemonstracao() {
      return this.materiaisExemplo.reduce((soma, m) => soma + m.kg, 0);
    },

    ehCatador() {
      return !!this.usuarioAtual && this.usuarioAtual.perfil === "catador";
    },

    temaEscuro() {
      return this.tema === "escuro";
    },

    // No cadastro, lembra o material escolhido na página inicial.
    materialNoCadastro() {
      return !this.usuarioAtual && this.perfilForm === "morador" && !!this.formAgenda.material;
    },

    primeiroNome() {
      return this.usuarioAtual ? this.usuarioAtual.nome.split(" ")[0] : "";
    },

    rotuloContinuar() {
      return this.perfilForm === "catador" ? "Continuar como catador(a)" : "Continuar como morador(a)";
    },

    resumoQuando() {
      if (!this.formAgenda.data) return "Defina data e horário";
      const data = formatarDataLogica(this.formAgenda.data);
      return this.formAgenda.horario ? `${data} às ${this.formAgenda.horario}` : data;
    },

    textoContaLogada() {
      return this.ehCatador
        ? "Veja os pedidos abertos e aceite os que pode buscar."
        : "Já pode agendar coletas e acompanhar a situação de cada uma.";
    },

    coletasConcluidas() {
      return listarColetasConcluidas(this.agendamentos);
    },

    // Volume reciclado = demonstração + peso registrado nas coletas concluídas.
    totalReciclado() {
      return calcularTotalReciclado(this.coletasConcluidas, this.materiaisExemplo);
    },

    pedidosAbertos() {
      return listarPedidosAbertos(this.agendamentos);
    },

    minhasAceitas() {
      return listarColetasDoCatador(this.agendamentos, this.usuarioAtual && this.usuarioAtual.id, "aceita");
    },

    minhasConcluidas() {
      return listarColetasDoCatador(
        this.agendamentos,
        this.usuarioAtual && this.usuarioAtual.id,
        "concluida"
      );
    },

    agendamentosDoUsuario() {
      return filtrarAgendamentosDoUsuario(this.agendamentos, this.usuarioAtual && this.usuarioAtual.id);
    },

    historicoPublico() {
      return ordenarAgendamentos(this.agendamentos).map(paraPainelPublico);
    },

    // Mesma base do total: dados de demonstração + coletas concluídas.
    volumeExibido() {
      const base = this.materiaisExemplo.map((m) => ({ material: m.nome, quantidade: m.kg }));
      return calcularVolumePorMaterial([...base, ...this.coletasConcluidas]);
    },

    composicao() {
      return calcularParticipacao(this.volumeExibido);
    },

    etapaAtual() {
      return this.etapaSimulacao === null ? null : this.etapasSimulacao[this.etapaSimulacao];
    },

    rotuloSimulacao() {
      if (this.etapaSimulacao === null) return "Ver simulação";
      return this.etapaSimulacao < this.etapasSimulacao.length - 1 ? "Próxima etapa" : "Recomeçar";
    },

    dicaParte() {
      return this.composicao.find((p) => p.material === this.parteAtiva) || null;
    },

    materialPrincipalExibido() {
      return calcularMaterialPrincipal(this.volumeExibido);
    },
  },

  mounted() {
    document.title = tituloDaTela(this.view);
    // Voltar e avançar do navegador trocam de tela. Âncoras que não são rotas
    // (o link de pular para o conteúdo) são ignoradas.
    window.addEventListener("popstate", () => {
      const tela = window.location.hash ? telaDaRota(window.location.hash) : "home";
      if (tela) this.irPara(tela, { historico: false });
    });
  },

  methods: {
    chave(nome) {
      return chaveDe(nome, this.modoDemo);
    },

    irPara(destino, { historico = true } = {}) {
      this.view = destino;
      document.title = tituloDaTela(destino);
      if (historico && window.location.hash !== ROTAS[destino]) {
        window.history.pushState({ tela: destino }, "", ROTAS[destino]);
      }
      this.mensagemConta = "";
      this.mensagemAgenda = "";
      this.erroAgenda = "";
      this.erroMaterial = "";
      this.mensagemColetas = "";
      this.erroColetas = "";
      this.novoId = null;
      if (destino === "agendamento" && this.usuarioAtual && !this.formAgenda.bairro) {
        this.formAgenda.bairro = this.usuarioAtual.bairro || "";
      }
      window.scrollTo({ top: 0, behavior: reduzirMovimento() ? "auto" : "smooth" });
      nextTick(() => {
        const principal = document.getElementById("conteudo");
        if (principal) principal.focus({ preventScroll: true });
      });
    },

    comecarPor(nomeMaterial) {
      this.formAgenda.material = nomeMaterial;
      this.agendarPeloInicio();
    },

    // Sem conta, quem quer agendar vai direto ao cadastro de morador; o
    // material escolhido continua guardado e reaparece no agendamento.
    agendarPeloInicio() {
      if (!this.usuarioAtual) this.abrirCadastro("morador");
      else this.irPara("agendamento");
    },

    // Um só botão conduz a simulação (o foco do teclado não se perde):
    // Ver simulação -> Próxima etapa -> Próxima etapa -> Recomeçar.
    acaoSimulacao() {
      if (this.etapaSimulacao === null || this.etapaSimulacao >= this.etapasSimulacao.length - 1) {
        this.etapaSimulacao = 0;
      } else {
        this.etapaSimulacao += 1;
      }
    },

    dataCurta(iso) {
      return formatarDataCurta(iso);
    },

    // Dica da barra de composição: posiciona sobre o centro do bloco ativo.
    ativarParte(material, evento) {
      const bloco = evento.currentTarget;
      const barra = bloco.parentElement.getBoundingClientRect();
      const caixa = bloco.getBoundingClientRect();
      this.parteAtiva = material;
      this.dicaX = caixa.left - barra.left + caixa.width / 2;
    },

    corrigirPeso(ag) {
      this.pesosAConfirmar = { ...this.pesosAConfirmar, [ag.id]: null };
      this.focar(`peso-${ag.id}`);
    },

    mostrarCartao(idElemento) {
      nextTick(() => {
        const alvo = document.getElementById(idElemento);
        if (!alvo) return;
        alvo.scrollIntoView({ block: "center", behavior: reduzirMovimento() ? "auto" : "smooth" });
        alvo.focus({ preventScroll: true });
      });
    },

    iconeMaterial(nome) {
      const m = this.tiposMaterial.find((t) => t.nome === nome);
      return m ? m.icone : "";
    },

    estiloMaterial(nome) {
      const slug = SLUG_MATERIAL[nome] || "vazio";
      return { "--c": `var(--mat-${slug})`, "--t": `var(--mat-${slug}-t)` };
    },

    // Escolha manual: vale até a pessoa trocar de novo e fica salva no navegador.
    alternarTema() {
      this.tema = this.temaEscuro ? "claro" : "escuro";
      document.documentElement.dataset.tema = this.tema;
      aplicarCorDoNavegador(this.tema);
      try {
        localStorage.setItem(CHAVE_TEMA, this.tema);
      } catch (erro) {
        console.error("Falha ao salvar o tema", erro);
      }
    },

    formatarData(iso) {
      return formatarDataLogica(iso);
    },

    // O perfil marcado no cadastro depende de onde a pessoa veio: quem chega
    // por um agendamento ou por um material é morador; a entrada do catador
    // marca catador. A pessoa pode trocar no formulário.
    abrirCadastro(perfil) {
      this.perfilForm = perfil;
      this.irPara("conta");
    },

    abrirCadastroCatador() {
      this.abrirCadastro("catador");
    },

    entrarComoCatador() {
      if (this.ehCatador) this.irPara("coletas");
      else this.abrirCadastro("catador");
    },

    focar(id) {
      nextTick(() => {
        const alvo = document.getElementById(id) || document.querySelector(id);
        if (alvo) alvo.focus();
      });
    },

    telaInicialDoPerfil() {
      return this.ehCatador ? "coletas" : "agendamento";
    },

    // Grava a lista inteira antes de trocá-la na tela: se falhar, nada muda.
    persistirAgendamentos(lista) {
      if (!salvar(this.chave("agendamentos"), lista)) return false;
      this.agendamentos = lista;
      return true;
    },

    substituirAgendamento(atualizado) {
      return this.agendamentos.map((ag) => (ag.id === atualizado.id ? atualizado : ag));
    },

    cadastrarOuEntrar() {
      this.enviandoConta = true;
      const email = this.formConta.email.toLowerCase();
      let usuario = this.usuarios.find((u) => u.email === email);

      let novaConta = false;

      if (!usuario) {
        usuario = {
          id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
          nome: this.formConta.nome,
          email,
          perfil: this.perfilForm,
          cooperativa: this.formConta.cooperativa,
          bairro: this.formConta.bairro,
        };
        novaConta = true;
      }

      const usuarios = novaConta ? [...this.usuarios, usuario] : this.usuarios;
      if (
        (novaConta && !salvar(this.chave("usuarios"), usuarios)) ||
        !salvar(this.chave("sessao"), usuario)
      ) {
        this.erroConta = ERRO_SALVAR + " Seus dados continuam no formulário: tente de novo.";
        this.enviandoConta = false;
        this.focar("erro-conta");
        return;
      }

      this.erroConta = "";
      this.usuarios = usuarios;
      this.mensagemConta = novaConta ? "Conta criada." : "Você entrou.";
      this.usuarioAtual = usuario;
      this.formConta = { nome: "", email: "", cooperativa: "", bairro: "" };

      setTimeout(() => {
        this.enviandoConta = false;
        this.irPara(this.telaInicialDoPerfil());
      }, 500);
    },

    sair() {
      if (this.modoDemo) {
        this.sairDaDemonstracao();
        return;
      }
      this.usuarioAtual = null;
      try {
        localStorage.removeItem(this.chave("sessao"));
      } catch (erro) {
        console.error("Falha ao encerrar a sessão", erro);
      }
      this.irPara("home");
    },

    // ---------- Demonstração para portfólio ----------

    // Entra (ou volta) na demonstração com o perfil pedido. Os dados fictícios
    // são criados só na primeira vez; depois, as mudanças feitas continuam lá.
    explorarComo(perfil) {
      try {
        sessionStorage.setItem(CHAVE_MODO_DEMO, "1");
      } catch (erro) {
        console.error("Falha ao marcar a demonstração", erro);
      }
      this.modoDemo = true;
      if (!carregar(this.chave("agendamentos"), null)) {
        salvar(this.chave("agendamentos"), criarDadosDemonstracao());
        salvar(this.chave("usuarios"), [DEMO_MORADOR, DEMO_CATADOR]);
      }
      const usuario = perfil === "catador" ? DEMO_CATADOR : DEMO_MORADOR;
      salvar(this.chave("sessao"), usuario);
      this.usuarios = carregar(this.chave("usuarios"), [DEMO_MORADOR, DEMO_CATADOR]);
      this.agendamentos = carregar(this.chave("agendamentos"), []).map(normalizarAgendamento);
      this.usuarioAtual = usuario;
      this.limparFormularios(usuario);
      this.irPara(perfil === "catador" ? "coletas" : "agendamento");
    },

    alternarPerfilDemo() {
      this.explorarComo(this.ehCatador ? "morador" : "catador");
    },

    sairDaDemonstracao() {
      try {
        sessionStorage.removeItem(CHAVE_MODO_DEMO);
      } catch (erro) {
        console.error("Falha ao sair da demonstração", erro);
      }
      this.modoDemo = false;
      this.usuarios = carregar(this.chave("usuarios"), []);
      this.usuarioAtual = carregar(this.chave("sessao"), null);
      this.agendamentos = carregar(this.chave("agendamentos"), []).map(normalizarAgendamento);
      this.limparFormularios(this.usuarioAtual);
      this.irPara("home");
    },

    limparFormularios(usuario) {
      this.formAgenda = {
        data: "",
        horario: "",
        endereco: "",
        bairro: (usuario && usuario.bairro) || "",
        material: "",
        quantidade: null,
      };
      this.pesos = {};
      this.errosPeso = {};
      this.pesosAConfirmar = {};
      this.ultimaAcao = null;
    },

    agendarColeta() {
      if (!this.formAgenda.material) {
        this.mensagemAgenda = "";
        this.erroMaterial = "Escolha o tipo de material para continuar.";
        this.focar('input[name="material"]');
        return;
      }
      this.erroMaterial = "";

      this.erroAgenda = "";
      this.mensagemAgenda = "";
      this.enviandoAgenda = true;
      const novoAgendamento = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        usuarioId: this.usuarioAtual.id,
        nomeUsuario: this.usuarioAtual.nome,
        ...this.formAgenda,
        status: "agendada",
      };

      setTimeout(() => {
        this.enviandoAgenda = false;
        if (!this.persistirAgendamentos([...this.agendamentos, novoAgendamento])) {
          this.erroAgenda = ERRO_SALVAR + " Seus dados continuam no formulário: tente de novo.";
          this.focar("erro-agenda");
          return;
        }

        this.novoId = novoAgendamento.id;
        this.mensagemAgenda = "Coleta agendada. Avisaremos aqui quando um catador aceitar.";
        this.formAgenda = {
          data: "",
          horario: "",
          endereco: "",
          bairro: this.usuarioAtual.bairro || "",
          material: "",
          quantidade: null,
        };
      }, 350);
    },

    aceitar(ag) {
      this.mensagemColetas = "";
      this.erroColetas = "";
      let atualizado;
      try {
        atualizado = aceitarColeta(ag, this.usuarioAtual);
      } catch (erro) {
        this.erroColetas = erro.message;
        return;
      }
      if (!this.persistirAgendamentos(this.substituirAgendamento(atualizado))) {
        this.erroColetas = ERRO_SALVAR + " A coleta continua em Pedidos abertos: tente de novo.";
        return;
      }
      this.novoId = atualizado.id;
      this.mensagemColetas = "Coleta aceita. O endereço completo está em Aceitas por você.";
      this.oferecerDesfazer("aceite", atualizado.id);
      // O cartão muda de grupo: leva a pessoa até ele.
      this.mostrarCartao(`coleta-${atualizado.id}`);
    },

    // Desistir de uma coleta aceita: ela volta para Pedidos abertos.
    desistir(ag) {
      this.mensagemColetas = "";
      this.erroColetas = "";
      let devolvida;
      try {
        devolvida = devolverColeta(ag, this.usuarioAtual.id);
      } catch (erro) {
        this.erroColetas = erro.message;
        return;
      }
      if (!this.persistirAgendamentos(this.substituirAgendamento(devolvida))) {
        this.erroColetas = ERRO_SALVAR + " A coleta continua aceita por você: tente de novo.";
        return;
      }
      this.mensagemColetas = "Você desistiu da coleta. Ela voltou para Pedidos abertos.";
      this.oferecerDesfazer("desistencia", devolvida.id);
      this.focar("retorno-coletas");
    },

    // O Desfazer fica disponível por 10 segundos depois de aceitar ou desistir.
    oferecerDesfazer(tipo, id) {
      clearTimeout(this.temporizadorDesfazer);
      this.ultimaAcao = { tipo, id };
      this.temporizadorDesfazer = setTimeout(() => {
        this.ultimaAcao = null;
      }, 10000);
    },

    desfazer() {
      const acao = this.ultimaAcao;
      if (!acao) return;
      clearTimeout(this.temporizadorDesfazer);
      this.ultimaAcao = null;
      const ag = this.agendamentos.find((item) => item.id === acao.id);
      if (!ag) return;
      let atualizado;
      try {
        atualizado =
          acao.tipo === "aceite"
            ? devolverColeta(ag, this.usuarioAtual.id)
            : aceitarColeta(ag, this.usuarioAtual);
      } catch (erro) {
        this.erroColetas = erro.message;
        return;
      }
      if (!this.persistirAgendamentos(this.substituirAgendamento(atualizado))) {
        this.erroColetas = ERRO_SALVAR + " Tente desfazer de novo.";
        return;
      }
      this.mensagemColetas =
        acao.tipo === "aceite"
          ? "Aceite desfeito. A coleta voltou para Pedidos abertos."
          : "Desistência desfeita. A coleta continua aceita por você.";
      this.focar("retorno-coletas");
    },

    registrar(ag, confirmado = false) {
      this.mensagemColetas = "";
      this.erroColetas = "";
      const valor = this.pesos[ag.id];
      const erroCampo = validarPeso(valor);
      if (erroCampo) {
        this.errosPeso = { ...this.errosPeso, [ag.id]: erroCampo };
        nextTick(() => {
          const campo = document.getElementById(`peso-${ag.id}`);
          if (campo) campo.focus();
        });
        return;
      }
      this.errosPeso = { ...this.errosPeso, [ag.id]: "" };

      // Peso muito diferente da estimativa: confirma antes de virar número público.
      if (!confirmado && pesoForaDoEsperado(valor, ag.quantidade)) {
        this.pesosAConfirmar = { ...this.pesosAConfirmar, [ag.id]: Number(valor) };
        this.focar(`confirmar-peso-${ag.id}`);
        return;
      }
      this.pesosAConfirmar = { ...this.pesosAConfirmar, [ag.id]: null };

      let atualizado;
      try {
        atualizado = registrarPeso(ag, this.usuarioAtual.id, valor);
      } catch (erro) {
        this.erroColetas = erro.message;
        return;
      }
      if (!this.persistirAgendamentos(this.substituirAgendamento(atualizado))) {
        this.erroColetas = ERRO_SALVAR + " O peso digitado continua no campo: tente de novo.";
        return;
      }
      this.novoId = atualizado.id;
      this.ultimaAcao = null;
      this.mensagemColetas = `Peso registrado: ${atualizado.pesoReal} kg. A coleta foi concluída.`;
      this.mostrarCartao(`coleta-${atualizado.id}`);
    },
  },
});

// Lixeira ilustrada: a cor vem das variáveis CSS --c (corpo) e --t (ícone).
app.component("lixeira", {
  props: { icone: { type: String, default: "" }, aberta: { type: Boolean, default: false } },
  template: `
    <svg class="lixeira" :class="{ aberta }" viewBox="0 -24 120 174" aria-hidden="true">
      <g class="lixeira-tampa">
        <rect x="12" y="12" width="96" height="16" rx="6"></rect>
        <rect x="46" y="4" width="28" height="11" rx="5"></rect>
      </g>
      <path class="lixeira-corpo" d="M20 32H100L94 139Q93.5 146 87 146H33Q26.5 146 26 139Z"></path>
      <path class="lixeira-friso" d="M43 42 45 136M60 42V136M77 42 75 136"></path>
      <g class="lixeira-icone" transform="translate(38 64) scale(1.8)" v-html="icone"></g>
    </svg>`,
});

// Revela um elemento uma única vez, quando ele entra na tela.
app.directive("visivel", {
  mounted(el) {
    if (reduzirMovimento() || !("IntersectionObserver" in window)) {
      el.classList.add("visivel");
      return;
    }
    const observador = new window.IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          el.classList.add("visivel");
          observador.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observador.observe(el);
  },
});

const vm = app.mount("#app");
if (document.documentElement.dataset.tema) aplicarCorDoNavegador(document.documentElement.dataset.tema);

// Sem escolha manual salva, acompanha a troca de tema do sistema em tempo real.
if (preferenciaEscura && preferenciaEscura.addEventListener) {
  preferenciaEscura.addEventListener("change", (evento) => {
    if (!document.documentElement.dataset.tema) vm.tema = evento.matches ? "escuro" : "claro";
  });
}
