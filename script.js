/* Desenvolvedor: MHKoch <matheushkoch@gmail.com> */

'use strict';

const URL_LISTAGEM = 'listagem.php';
const URL_ALTERAR = 'alterar.php';

// Colunas da tabela, na ordem em que aparecem. `formatar` é opcional e
// devolve um texto ou um elemento HTML.
const COLUNAS = [
    { campo: 'protocolo', titulo: 'Protocolo' },
    { campo: 'cliente', titulo: 'Cliente' },
    { campo: 'dataCriacao', titulo: 'Data criação', formatar: formatarData },
    { campo: 'dataAtualizacao', titulo: 'Data atualização', formatar: formatarData },
    { campo: 'problema', titulo: 'Problema' },
    { campo: 'conexao', titulo: 'Conexão', formatar: criarEtiqueta },
    { campo: 'situacao', titulo: 'Situação' },
    { campo: 'tipo', titulo: 'Tipo' },
];

const estado = {
    coluna: 'dataAtualizacao',
    direcao: 'desc',
    pagina: 1,
    itens: 25,
    busca: '',
};

// Número do pedido mais recente, para descartar respostas atrasadas
let ultimoPedido = 0;

const el = (id) => document.getElementById(id);

/* ---------- Dados ---------- */

// Envia os parâmetros por POST e devolve a resposta JSON já convertida
function enviarPost(url, parametros) {
    return new Promise((resolve, reject) => {
        var xmlhttp = new XMLHttpRequest();
        xmlhttp.onreadystatechange = function () {
            if (this.readyState !== 4) return;

            if (this.status !== 200) {
                reject(new Error(`HTTP ${this.status}`));
                return;
            }

            try {
                resolve(JSON.parse(this.responseText));
            } catch (erro) {
                reject(erro);
            }
        };
        xmlhttp.open('POST', url, true);
        xmlhttp.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        xmlhttp.send(new URLSearchParams(parametros).toString());
    });
}

/**
 * Pede ao servidor só os tickets da página atual.
 *
 * @returns {Promise<{recordsTotal: number, recordsFiltered: number, data: object[]}>}
 */
function buscarTickets({ coluna, direcao, pagina, itens, busca }) {
    return enviarPost(URL_LISTAGEM, { coluna, direcao, length: itens, pagina, search: busca });
}

/** Muda a situação no servidor e devolve o ticket já alterado. */
function salvarSituacao(protocolo, situacao) {
    return enviarPost(URL_ALTERAR, { protocolo, situacao });
}

/* ---------- Formatação ---------- */

// Minúsculas e sem acentos: "Conectado" vira a classe "etiqueta-conectado"
function normalizar(texto) {
    return String(texto).trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

// "2026-01-31 14:05:00" -> "31/01/2026 14:05"
function formatarData(data) {
    const [dia, hora] = data.split(' ');
    return `${dia.split('-').reverse().join('/')} ${hora.slice(0, 5)}`;
}

function criarEtiqueta(texto) {
    const span = document.createElement('span');
    span.className = `etiqueta etiqueta-${normalizar(texto)}`;
    span.textContent = texto;
    return span;
}

/* ---------- Tela ---------- */

function criarCabecalho() {
    for (const { campo, titulo } of COLUNAS) {
        const botao = document.createElement('button');
        botao.type = 'button';
        botao.className = 'ordenar';
        botao.textContent = titulo;
        botao.addEventListener('click', () => ordenarPor(campo));

        const th = document.createElement('th');
        th.dataset.campo = campo;
        th.append(botao);
        el('cabecalho').append(th);
    }

    const acoes = document.createElement('th');
    acoes.className = 'titulo-acoes';
    acoes.textContent = 'Ações';
    el('cabecalho').append(acoes);
}

function marcarOrdenacao() {
    for (const th of el('cabecalho').querySelectorAll('[data-campo]')) {
        const ativa = th.dataset.campo === estado.coluna;
        const sentido = estado.direcao === 'asc' ? 'ascending' : 'descending';
        th.setAttribute('aria-sort', ativa ? sentido : 'none');
    }
}

// `append` e `replaceChildren` tratam os dados como texto, então HTML vindo
// do servidor não é executado.
function preencherCelula(celula, { campo, formatar }, ticket) {
    const valor = ticket[campo];
    celula.replaceChildren(formatar ? formatar(valor) : valor);
}

function criarBotaoAcao(texto, acao) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = texto;
    botao.dataset.acao = acao;
    return botao;
}

// A linha guarda o protocolo, para ser encontrada depois, e o próprio
// ticket, para descobrir o que mudou.
function criarLinha(ticket) {
    const linha = document.createElement('tr');
    linha.dataset.protocolo = ticket.protocolo;
    linha.ticket = ticket;

    for (const coluna of COLUNAS) preencherCelula(linha.insertCell(), coluna, ticket);

    const acoes = linha.insertCell();
    acoes.className = 'acoes';
    acoes.append(criarBotaoAcao('Mudar situação', 'mudar'), criarBotaoAcao('Fechar', 'fechar'));
    return linha;
}

// Monta todas as linhas fora da página e insere de uma vez: o navegador
// redesenha a tabela uma única vez.
function mostrarLinhas(tickets) {
    el('corpo').replaceChildren(...tickets.map(criarLinha));
}

function mostrarAviso(texto) {
    const tr = document.createElement('tr');
    const td = tr.insertCell();
    td.colSpan = COLUNAS.length + 1; // + coluna de ações
    td.className = 'aviso';
    td.textContent = texto;
    el('corpo').replaceChildren(tr);
}

function mostrarMensagem(texto) {
    el('mensagem').textContent = texto;
    el('mensagem').hidden = texto === '';
}

function mostrarResumo(total) {
    const primeiro = total === 0 ? 0 : (estado.pagina - 1) * estado.itens + 1;
    const ultimo = Math.min(estado.pagina * estado.itens, total);
    el('resumo').textContent = `Mostrando ${primeiro} até ${ultimo} de ${total} registro(s)`;
}

function criarBotaoPagina(texto, pagina, { rotulo, desativado = false }) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = texto;
    botao.disabled = desativado;
    botao.setAttribute('aria-label', rotulo);
    botao.addEventListener('click', () => irParaPagina(pagina));
    return botao;
}

// Mostra até 5 páginas, com a atual no meio sempre que possível
function mostrarPaginacao(total) {
    const ultima = Math.max(1, Math.ceil(total / estado.itens));
    const inicio = Math.max(1, Math.min(estado.pagina - 2, ultima - 4));
    const fim = Math.min(ultima, inicio + 4);

    const botoes = [criarBotaoPagina('«', estado.pagina - 1, {
        rotulo: 'Página anterior',
        desativado: estado.pagina === 1,
    })];

    for (let pagina = inicio; pagina <= fim; pagina++) {
        const botao = criarBotaoPagina(pagina, pagina, { rotulo: `Página ${pagina}` });
        if (pagina === estado.pagina) botao.setAttribute('aria-current', 'page');
        botoes.push(botao);
    }

    botoes.push(criarBotaoPagina('»', estado.pagina + 1, {
        rotulo: 'Próxima página',
        desativado: estado.pagina === ultima,
    }));

    el('paginacao').replaceChildren(...botoes);
}

/* ---------- Alterar só uma linha ---------- */

function acharLinha(protocolo) {
    return el('corpo').querySelector(`tr[data-protocolo="${CSS.escape(protocolo)}"]`);
}

/** Atualiza apenas as células que mudaram, sem redesenhar o resto da tabela. */
function alterarLinha(ticket) {
    const linha = acharLinha(ticket.protocolo);
    if (!linha) return; // o ticket não está na página atual

    COLUNAS.forEach((coluna, indice) => {
        if (linha.ticket[coluna.campo] === ticket[coluna.campo]) return;

        const celula = linha.cells[indice];
        preencherCelula(celula, coluna, ticket);
        celula.classList.remove('alterada');
        void celula.offsetWidth; // reinicia a animação se a célula mudar de novo
        celula.classList.add('alterada');
    });
    linha.ticket = ticket;
}

/** Tira apenas a linha do ticket e completa a página com o próximo da lista. */
function removerLinha(protocolo) {
    const linha = acharLinha(protocolo);
    if (linha) {
        const vizinha = linha.nextElementSibling ?? linha.previousElementSibling;
        const tinhaFoco = linha.contains(document.activeElement);
        linha.remove();
        // Quem usa o teclado continua na linha vizinha
        if (tinhaFoco) vizinha?.querySelector('[data-acao="fechar"]')?.focus();
    }
    return completarPagina();
}

// Busca a página atual e acerta só as diferenças: linhas que já estão na
// tela são aproveitadas.
async function completarPagina() {
    const pedido = ++ultimoPedido;
    try {
        const { recordsFiltered: total, data } = await buscarTickets(estado);
        if (pedido !== ultimoPedido) return;

        // A última linha da última página saiu: volta para a página que ainda existe
        if (data.length === 0 && estado.pagina > 1) {
            irParaPagina(Math.max(1, Math.ceil(total / estado.itens)));
            return;
        }

        const corpo = el('corpo');
        data.forEach((ticket, posicao) => {
            alterarLinha(ticket);
            const linha = acharLinha(ticket.protocolo) ?? criarLinha(ticket);
            if (corpo.children[posicao] !== linha) corpo.insertBefore(linha, corpo.children[posicao] ?? null);
        });
        while (corpo.children.length > data.length) corpo.lastElementChild.remove();

        if (total === 0) mostrarAviso('Nenhum ticket encontrado.');
        mostrarResumo(total);
        mostrarPaginacao(total);
    } catch (erro) {
        if (pedido !== ultimoPedido) return;
        console.error(erro);
        mostrarMensagem('Não foi possível atualizar a lista.');
    }
}

async function mudarSituacao(linha, situacao) {
    if (linha.ariaBusy === 'true') return; // evita clique duplo
    linha.ariaBusy = 'true';
    mostrarMensagem('');

    try {
        const ticket = await salvarSituacao(linha.dataset.protocolo, situacao);
        if (ticket.situacao === 'Fechado') await removerLinha(ticket.protocolo);
        else alterarLinha(ticket);
    } catch (erro) {
        console.error(erro);
        mostrarMensagem('Não foi possível alterar o ticket. Tente de novo.');
    } finally {
        linha.ariaBusy = 'false';
    }
}

/* ---------- Ações ---------- */

async function atualizarTabela() {
    const pedido = ++ultimoPedido;
    marcarOrdenacao();

    try {
        const { recordsFiltered: total, data } = await buscarTickets(estado);
        // Se outro pedido começou enquanto este esperava, vale o mais novo
        if (pedido !== ultimoPedido) return;

        if (total === 0) mostrarAviso('Nenhum ticket encontrado.');
        else mostrarLinhas(data);
        mostrarResumo(total);
        mostrarPaginacao(total);
    } catch (erro) {
        if (pedido !== ultimoPedido) return;
        console.error(erro);
        mostrarAviso(location.protocol === 'file:'
            ? 'Abra por um servidor com PHP (veja o README).'
            : 'Não foi possível carregar os tickets.');
    }
}

function ordenarPor(campo) {
    const inverter = estado.coluna === campo && estado.direcao === 'asc';
    estado.coluna = campo;
    estado.direcao = inverter ? 'desc' : 'asc';
    irParaPagina(1);
}

function irParaPagina(pagina) {
    estado.pagina = pagina;
    atualizarTabela();
}

el('itensPorPagina').addEventListener('change', (evento) => {
    estado.itens = Number(evento.target.value);
    irParaPagina(1);
});

// Um único ouvinte no corpo da tabela atende os botões de todas as linhas
el('corpo').addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-acao]');
    if (!botao) return;

    const linha = botao.closest('tr');
    const proxima = linha.ticket.situacao === 'Aberto' ? 'Respondido' : 'Aberto';
    mudarSituacao(linha, botao.dataset.acao === 'fechar' ? 'Fechado' : proxima);
});

// Espera a pessoa parar de digitar antes de buscar
let esperaBusca;
el('busca').addEventListener('input', (evento) => {
    clearTimeout(esperaBusca);
    esperaBusca = setTimeout(() => {
        estado.busca = evento.target.value;
        irParaPagina(1);
    }, 250);
});

estado.itens = Number(el('itensPorPagina').value);
estado.busca = el('busca').value;
criarCabecalho();
atualizarTabela();
