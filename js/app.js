import {
  calcularTotalReciclado,
  ordenarAgendamentos,
  filtrarAgendamentosDoUsuario,
  calcularVolumePorMaterial,
  calcularMaterialPrincipal,
  formatarData as formatarDataLogica,
} from "./logica.js";

const { createApp, nextTick } = Vue;

const CHAVE_USUARIOS = "ecocoleta_usuarios";
const CHAVE_SESSAO = "ecocoleta_sessao";
const CHAVE_AGENDAMENTOS = "ecocoleta_agendamentos";

function carregar(chave, padrao) {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto ? JSON.parse(bruto) : padrao;
  } catch (erro) {
    console.error("Falha ao ler", chave, erro);
    return padrao;
  }
}

function salvar(chave, valor) {
  localStorage.setItem(chave, JSON.stringify(valor));
}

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

const SEM_MATERIAL = { cor: "#c9d0d3", texto: "#101417" };

const app = createApp({
  data() {
    return {
      view: "home",
      animarEntrada: true,

      usuarios: carregar(CHAVE_USUARIOS, []),
      usuarioAtual: carregar(CHAVE_SESSAO, null),
      agendamentos: carregar(CHAVE_AGENDAMENTOS, []),

      perfilForm: "morador",
      formConta: { nome: "", email: "", cooperativa: "", bairro: "" },
      mensagemConta: "",
      enviandoConta: false,

      formAgenda: { data: "", horario: "", endereco: "", material: "", quantidade: null },
      mensagemAgenda: "",
      erroAgenda: "",
      enviandoAgenda: false,
      novoId: null,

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
          cor: "#1d4ed8",
          texto: "#ffffff",
          dica: "Jornais, caixas e revistas",
          icone:
            '<path d="M6 3.5h9l3 3V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20V4a.5.5 0 0 1 .5-.5Z"></path><path d="M15 3.5V7h3"></path><path d="M9 12h6M9 15.5h6"></path>',
        },
        {
          nome: "Plástico",
          cor: "#d62828",
          texto: "#ffffff",
          dica: "Garrafas, potes e embalagens",
          icone:
            '<path d="M10 2.5h4v3.2l1.3 1.6c.5.6.7 1.3.7 2V19a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9.3c0-.7.2-1.4.7-2L10 5.7V2.5Z"></path><path d="M8.7 13h6.6"></path>',
        },
        {
          nome: "Vidro",
          cor: "#15803d",
          texto: "#ffffff",
          dica: "Garrafas, potes e frascos",
          icone:
            '<path d="M9 2.5h6l.8 5.5c.3 2 .2 4-1.2 5.4-.8.8-1.1 1.4-1.1 2.6v3.5a1.5 1.5 0 0 1-1.5 1.5h0A1.5 1.5 0 0 1 10.5 19.5V16c0-1.2-.3-1.8-1.1-2.6-1.4-1.4-1.5-3.4-1.2-5.4L9 2.5Z"></path>',
        },
        {
          nome: "Metal",
          cor: "#ffc400",
          texto: "#101417",
          dica: "Latas, tampas e fios",
          icone:
            '<ellipse cx="12" cy="6" rx="6" ry="2.4"></ellipse><path d="M6 6v12c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4V6"></path><path d="M6 12c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4"></path>',
        },
        {
          nome: "Misto",
          cor: "#5b6670",
          texto: "#ffffff",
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

    totalReciclado() {
      return calcularTotalReciclado(this.agendamentos, this.materiaisExemplo);
    },

    agendamentosDoUsuario() {
      return filtrarAgendamentosDoUsuario(this.agendamentos, this.usuarioAtual && this.usuarioAtual.id);
    },

    agendamentosOrdenados() {
      return ordenarAgendamentos(this.agendamentos);
    },

    // Mesma base do total: dados de demonstração + coletas agendadas.
    volumeExibido() {
      const base = this.materiaisExemplo.map((m) => ({ material: m.nome, quantidade: m.kg }));
      return calcularVolumePorMaterial([...base, ...this.agendamentos]);
    },

    materialPrincipalExibido() {
      return calcularMaterialPrincipal(this.volumeExibido);
    },
  },

  mounted() {
    // A animação de entrada da home roda uma vez; ao voltar para a home, não repete.
    setTimeout(() => {
      this.animarEntrada = false;
    }, 3000);
  },

  methods: {
    irPara(destino) {
      this.view = destino;
      this.mensagemConta = "";
      this.mensagemAgenda = "";
      this.erroAgenda = "";
      this.novoId = null;
      window.scrollTo({ top: 0, behavior: reduzirMovimento() ? "auto" : "smooth" });
      nextTick(() => {
        const principal = document.getElementById("conteudo");
        if (principal) principal.focus({ preventScroll: true });
      });
    },

    comecarPor(nomeMaterial) {
      this.formAgenda.material = nomeMaterial;
      this.irPara("agendamento");
    },

    estiloMaterial(nome) {
      const m = this.tiposMaterial.find((t) => t.nome === nome) || SEM_MATERIAL;
      return { "--c": m.cor, "--t": m.texto };
    },

    formatarData(iso) {
      return formatarDataLogica(iso);
    },

    cadastrarOuEntrar() {
      this.enviandoConta = true;
      const email = this.formConta.email.toLowerCase();
      let usuario = this.usuarios.find((u) => u.email === email);

      if (!usuario) {
        usuario = {
          id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
          nome: this.formConta.nome,
          email,
          perfil: this.perfilForm,
          cooperativa: this.formConta.cooperativa,
          bairro: this.formConta.bairro,
        };
        this.usuarios.push(usuario);
        salvar(CHAVE_USUARIOS, this.usuarios);
        this.mensagemConta = "Conta criada com sucesso.";
      } else {
        this.mensagemConta = "Login realizado.";
      }

      this.usuarioAtual = usuario;
      salvar(CHAVE_SESSAO, usuario);
      this.formConta = { nome: "", email: "", cooperativa: "", bairro: "" };

      setTimeout(() => {
        this.enviandoConta = false;
        this.irPara("agendamento");
      }, 500);
    },

    sair() {
      this.usuarioAtual = null;
      localStorage.removeItem(CHAVE_SESSAO);
      this.irPara("home");
    },

    agendarColeta() {
      if (!this.formAgenda.material) {
        this.mensagemAgenda = "";
        this.erroAgenda = "Escolha o tipo de material para continuar.";
        return;
      }

      this.erroAgenda = "";
      this.enviandoAgenda = true;
      const novoAgendamento = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        usuarioId: this.usuarioAtual.id,
        nomeUsuario: this.usuarioAtual.nome,
        ...this.formAgenda,
      };

      setTimeout(() => {
        this.agendamentos.push(novoAgendamento);
        salvar(CHAVE_AGENDAMENTOS, this.agendamentos);

        this.novoId = novoAgendamento.id;
        this.mensagemAgenda = "Coleta agendada.";
        this.formAgenda = { data: "", horario: "", endereco: "", material: "", quantidade: null };
        this.enviandoAgenda = false;
      }, 350);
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

app.mount("#app");
