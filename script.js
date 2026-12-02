// TESTE MANUAL: defina um número fixo de colunas para experimentar (ex: 3, 4, 5).
// Deixe como null para voltar ao cálculo automático.
const FORCAR_COLUNAS = 2;
// ATIVAR OU DESATIVAR O MODO DE MANUTENÇÃO
const MODO_MANUTENCAO = true;

const logosInstitucionais = [

    "img/Logo_Fiep_Azul_Fundo_Transparente.png",

    "img/Logo_IEL_Azul_Fundo_Transparente.png",

    "img/Logo_Senai_Azul_Fundo_Transparente.png",

    "img/Logo_Sesi_Azul_Fundo_Transparente.png"
];

let logoAtual = 0;
let intervaloLogos;

function trocarLogoInstitucional() {

    const logo =
        document.getElementById(
            "logoInstitucionalRotativa"
        );

    if (!logo) return;

    logo.style.opacity = 0;

    setTimeout(() => {

        logo.src =
            logosInstitucionais[logoAtual];

        logo.style.opacity = 1;

        logoAtual++;

        if (
            logoAtual >=
            logosInstitucionais.length
        ) {
            logoAtual = 0;
        }

    }, 400);
}

function obterDataLocal() {

    const agora = new Date();

    const ano = agora.getFullYear();

    const mes =
        String(agora.getMonth() + 1)
            .padStart(2, "0");

    const dia =
        String(agora.getDate())
            .padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
}

let dataAtualSistema =
    obterDataLocal();


const avisosBanner = [

    "MATRÍCULAS ABERTAS!",

    "SIGA  @sesisenaiiel.ampere  NO INSTAGRAM",

    "EDUCAÇÃO PROFISSIONAL PARA TRANSFORMAR VIDAS",

    "CONSULTE A PROGRAMAÇÃO DAS SALAS"
];

let indiceBanner = 0;

function atualizarRelogio() {

    const agora = new Date();

    document.getElementById("horaAtual").textContent =
        agora.toLocaleTimeString("pt-BR");

    document.getElementById("dataAtual").textContent =
        agora
            .toLocaleDateString("pt-BR", {
                weekday: "long",
                day: "2-digit",
                month: "2-digit",
                year: "numeric"
            })
            .toUpperCase();

    const novaData =
        obterDataLocal();

    if (novaData !== dataAtualSistema) {

        console.log("Virada de dia detectada.");

        location.reload();
    }
}

function atualizarBanner() {

    document
        .getElementById("bannerTexto")
        .textContent =
        avisosBanner[indiceBanner];

    indiceBanner++;

    if (
        indiceBanner >=
        avisosBanner.length
    ) {

        indiceBanner = 0;
    }
}

// CORRIGIDO: agora equilibra "menos espaço vazio" com "proporção parecida com a tela"
function calcularGrade(total) {

    if (total <= 0) return { cols: 1, rows: 1 };

    const aspectoTela = 16 / 9;

    let colsIdeal =
        Math.round(Math.sqrt(total * aspectoTela));

    colsIdeal = Math.max(1, Math.min(colsIdeal, total));

    let melhor = null;

    const inicio = Math.max(1, colsIdeal - 2);
    const fim = Math.min(total, colsIdeal + 2);

    for (let cols = inicio; cols <= fim; cols++) {

        const rows = Math.ceil(total / cols);
        const desperdicio = (cols * rows) - total;
        const proporcao = cols / rows;
        const diferencaProporcao =
            Math.abs(proporcao - aspectoTela);

        if (
            !melhor ||
            desperdicio < melhor.desperdicio ||
            (
                desperdicio === melhor.desperdicio &&
                diferencaProporcao < melhor.diferencaProporcao
            )
        ) {
            melhor = {
                cols,
                rows,
                desperdicio,
                diferencaProporcao
            };
        }
    }

    return melhor;
}

function definirGrade(container, cols, rows) {

    container.style.gridTemplateColumns =
        `repeat(${cols}, 1fr)`;

    container.style.gridTemplateRows =
        `repeat(${rows}, 1fr)`;
}

function mostrarModoManutencao() {

    console.warn("Painel operando em modo de manutenção.");

    // Esconde QR Code
    document.getElementById("qrFlutuante")
        .style.display = "none";

    // Atualiza informações superiores
    document.getElementById("dataExibida")
        .textContent = "AVISO INSTITUCIONAL";

    document.getElementById("contadorSalas")
        .textContent = "";

    // Interrompe rotação de logos
    if (intervaloLogos) {
        clearInterval(intervaloLogos);
        intervaloLogos = null;
    }

    // Configura container
    const container = document.getElementById("salasContainer");

    container.classList.remove("modo-institucional");

    container.classList.add("modo-manutencao");

    container.style.gridTemplateColumns = "";
    container.style.gridTemplateRows = "";

    // Exibe mensagem
    container.innerHTML = `
        <div class="manutencao-conteudo">

            <div class="manutencao-icone">
                <span>⚙</span>
            </div>

            <h1>
                PAINEL DE SALAS EM MANUTENÇÃO
            </h1>

            <h2>
                Estamos realizando ajustes em nosso sistema.
            </h2>

            <p>
                Enquanto isso, para consultar sua sala de aula,
                procure seu professor ou a Coordenação Pedagógica.
            </p>

            <div class="manutencao-aviso">
                CONSULTA TEMPORARIAMENTE INDISPONÍVEL
            </div>

        </div>
    `;

    // Atualiza rodapé
    document.getElementById("ultimaAtualizacao")
        .textContent = "Sistema temporariamente indisponível.";

}

async function carregarDados() {

    // Verifica se o painel está em manutenção
    if (MODO_MANUTENCAO) {
        mostrarModoManutencao();
        return;
    }

    const agora = new Date();
    const diaSemana = agora.getDay(); // 0=domingo ... 6=sábado
    const horaAtual = agora.getHours();

    const ehSabado = diaSemana === 6;

    const dentroDoHorario = ehSabado
        ? (horaAtual >= 7 && horaAtual < 14)
        : (horaAtual >= 17 && horaAtual < 23);

    if (!dentroDoHorario) {

        mostrarModoInstitucional();

        return;
    }

    try {
        
        const resposta = await fetch(
            `https://thelucasb.github.io/painel-salas-dados/dados.json?v=${Date.now()}`
        );

        if (!resposta.ok) {
            throw new Error("Não foi possível acessar os dados.");
        }

        const dados = await resposta.json();

        const hoje =
            obterDataLocal();

        const turmasHoje =
            dados.filter(
                item => item.data === hoje
            );

        const rotulo = ehSabado
            ? "PROGRAMAÇÃO DA MANHÃ"
            : "PROGRAMAÇÃO NOTURNA";

        document.getElementById("dataExibida")
            .innerHTML =
            `<strong>${rotulo}:</strong> ${new Date(hoje + "T12:00:00")
                .toLocaleDateString("pt-BR")}`;

        const total = turmasHoje.length;

        document.getElementById("contadorSalas")
            .textContent =
            total === 1
                ? "01 AMBIENTE OCUPADO"
                : `${String(total).padStart(2, "0")} AMBIENTES OCUPADOS`;

        const ordemSalas = [
            "SALA 01",
            "SALA 02",
            "SALA 03",
            "SALA MÓVEL 01",
            "SALA MÓVEL 02",
            "LAB. INFORMÁTICA",
            "LAB. AUTOMAÇÃO",
            "LAB. ELÉTRICA",
            "LAB. MECÂNICA",
            "LAB. VESTUÁRIO"
        ];

        turmasHoje.sort((a, b) => {

            const posA =
                ordemSalas.indexOf(a.sala) === -1
                    ? 999
                    : ordemSalas.indexOf(a.sala);

            const posB =
                ordemSalas.indexOf(b.sala) === -1
                    ? 999
                    : ordemSalas.indexOf(b.sala);

            return posA - posB;
        });

        const container =
            document.getElementById("salasContainer");

        document
            .getElementById("qrFlutuante")
            .style.display = "block";

        container.classList.remove(
            "modo-institucional"
        );

        container.innerHTML = "";

        if (turmasHoje.length === 0) {

            definirGrade(container, 1, 1);

            container.innerHTML = `
                <div class="card sem-aulas">
                    <div class="sala">
                        SEM PROGRAMAÇÃO
                    </div>

                    <div class="turma">
                        Nenhuma aula programada para hoje.
                    </div>
                </div>
            `;

            document.getElementById("contadorSalas")
                .textContent =
                "0 ambientes ocupados";

            return;
        }

        let cols, rows;

        if (FORCAR_COLUNAS) {
            cols = FORCAR_COLUNAS;
            rows = Math.ceil(total / cols);
        } else {
            ({ cols, rows } = calcularGrade(total));
        }

        definirGrade(container, cols, rows);

        turmasHoje.forEach(item => {

            container.innerHTML += `
                <div class="card">
                    <div class="sala">
                        ${item.sala}
                    </div>

                    <div class="turma">
                        ${item.turma.toUpperCase()}
                    </div>
                </div>
            `;
        });

        document.getElementById("ultimaAtualizacao")
            .innerText =
            `Atualizado às ${new Date()
                .toLocaleTimeString("pt-BR")}`;

    } catch (error) {

        console.error("Erro ao carregar painel:", error);

        mostrarModoManutencao();

    }
}

function mostrarModoInstitucional() {

    document
        .getElementById("qrFlutuante")
        .style.display = "none";

    document.getElementById(
        "dataExibida"
    ).innerHTML =
        "PAINEL INSTITUCIONAL";

    document.getElementById(
        "contadorSalas"
    ).innerHTML = "";

    const container =
        document.getElementById(
            "salasContainer"
        );

    container.style.gridTemplateColumns = "";
    container.style.gridTemplateRows = "";

    container.classList.add(
        "modo-institucional"
    );

    container.innerHTML = `
    <div class="institucional-layout">

        <div class="logos-rotativas">

            <img
                id="logoInstitucionalRotativa"
                src="img/Logo_Sesi_Azul_Fundo_Transparente.png"
            >

        </div>

        <div class="qr-institucional">

            <h3>MATRÍCULAS ABERTAS</h3>

            <img
                src="img/qrcode-instagram.png"
            >

            <p>
                Escaneie para saber mais
            </p>

        </div>

    </div>
`;
    if (!intervaloLogos) {

        intervaloLogos = setInterval(
            trocarLogoInstitucional,
            8000
        );
    }

    trocarLogoInstitucional();
}

function mostrarModoManutencao() {

    // Esconde o QR Code flutuante
    document.getElementById("qrFlutuante")
        .style.display = "none";

    // Atualiza o cabeçalho de informações
    document.getElementById("dataExibida")
        .textContent = "PAINEL DE SALAS";

    document.getElementById("contadorSalas")
        .textContent = "";

    // Prepara o container
    const container = document.getElementById("salasContainer");

    container.classList.remove("modo-institucional");

    container.style.gridTemplateColumns = "1fr";
    container.style.gridTemplateRows = "1fr";

    // Exibe a mensagem
    container.innerHTML = `
        <div class="manutencao-container">

            <div class="manutencao-icone">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="100"
                    height="100"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a6 6 0 0 1-7.9 7.9l-6.8 6.8a2.1 2.1 0 0 1-3-3l6.8-6.8a6 6 0 0 1 7.9-7.9z"/>
                </svg>
            </div>

            <h1>PAINEL DE SALAS EM MANUTENÇÃO</h1>

            <p>
                Estamos trabalhando para restabelecer
                a programação das salas.
            </p>

            <p class="manutencao-orientacao">
                Para consultar sua sala de aula,
                procure seu professor ou a
                Coordenação Pedagógica.
            </p>

            <span class="manutencao-status">
                Agradecemos pela compreensão!
            </span>

        </div>
    `;

    document.getElementById("ultimaAtualizacao")
        .textContent = "Sistema temporariamente indisponível.";
}

atualizarRelogio();
carregarDados();

setInterval(
    atualizarRelogio,
    1000
);

setInterval(
    carregarDados,
    60000
);

setInterval(() => {

    location.reload();

}, 300000);

atualizarBanner();

setInterval(
    atualizarBanner,
    10000
);