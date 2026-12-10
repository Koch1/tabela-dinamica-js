# Tabela de dados com JavaScript puro

> **Desenvolvido por MHKoch**
>
> E-mail: matheushkoch@gmail.com

Exemplo de uma lista de tickets com busca, ordenação, paginação e botões para alterar ou fechar cada ticket. Não usa jQuery, DataTables nem outra biblioteca, e todos os dados são fictícios.

![Lista de tickets com busca, colunas ordenáveis, botões de ação e paginação](screenshot.png)

O navegador nunca baixa a lista inteira. Ele pede ao servidor uma página por vez, então a tela continua leve mesmo com muitos registros.

> **Não é obrigatório usar PHP.** Ele aparece aqui só como exemplo de servidor. Você pode usar Python, Node.js, Java, C#, Go ou outra linguagem. Veja [Usar outra linguagem](#usar-outra-linguagem).

## Vantagens

### Redução de dados

O servidor envia só os tickets da página atual. Estes são os tamanhos medidos neste exemplo, com 137 tickets:

| O que é enviado | Tamanho | Redução |
|---|---:|---:|
| Lista inteira | 32,4 KB | - |
| Página com 50 tickets | 11,9 KB | 63% |
| Página com 25 tickets (padrão) | 6,0 KB | **82%** |
| Busca por "joao" (11 tickets) | 2,7 KB | 92% |
| Página com 10 tickets | 2,4 KB | 93% |

Quanto maior a lista, maior a economia, porque o tamanho da página não muda. Estimativa para páginas de 25 tickets:

| Total de tickets | Lista inteira | Uma página | Redução |
|---:|---:|---:|---:|
| 1.000 | 236 KB | 6 KB | 97% |
| 10.000 | 2,4 MB | 6 KB | 99,7% |
| 100.000 | 23,6 MB | 6 KB | 99,97% |

Os tamanhos são do JSON sem compressão. Em troca, cada busca, ordenação ou mudança de página faz um novo pedido ao servidor.

### Outras vantagens

- **Abre mais rápido:** há menos dados para baixar, o que ajuda principalmente no celular e em conexões lentas.
- **Usa menos memória:** o navegador guarda e desenha só as linhas da página atual.
- **Desenha de uma vez:** as linhas são montadas na memória e entram juntas na tela. Usar `innerHTML +=` a cada linha faria o navegador refazer a tabela inteira a cada repetição.
- **Altera só o necessário:** ao mudar um ticket, atualiza apenas a célula que mudou. Ao fechar, remove apenas aquela linha.
- **Faz menos pedidos na busca:** espera 250 ms depois da última tecla, em vez de consultar a cada letra.
- **Não depende de bibliotecas:** HTML, CSS e JavaScript somam cerca de 17 KB, e não há pacotes para instalar ou atualizar.
- **Funciona com qualquer linguagem no servidor:** a tela só precisa receber um JSON no formato certo.

## Como rodar

Tem só este README, sem os arquivos? Copie-os da seção [Código completo](#código-completo).

Para rodar o exemplo como ele está, é preciso ter o PHP instalado. Nesta pasta, execute:

```bash
php -S localhost:8000
```

Depois acesse <http://localhost:8000>. Abrir o `index.html` com dois cliques não funciona, porque a página precisa de um servidor para responder aos pedidos.

## Arquivos

| Arquivo | O que faz |
|---|---|
| `index.html` | Estrutura da página: campo de busca, tabela vazia e rodapé |
| `screenshot.png` | Imagem usada neste README |
| `style.css` | Cores, espaçamentos e adaptação para celular |
| `script.js` | Envia os pedidos ao servidor e desenha a tabela com a resposta |
| `listagem.php` | Recebe os parâmetros da tela, consulta os dados e responde em JSON somente com os tickets da página atual |
| `dados.json` | Faz o papel do banco de dados, com 137 tickets fictícios. Nunca é alterado |
| `alterar.php` | Recebe a nova situação de um ticket e devolve o ticket atualizado |
| `dados.php` | Funções usadas pelo `listagem.php` e pelo `alterar.php`, como a leitura dos tickets |

## Sobre os dados

Todos os tickets são fictícios, gerados por sorteio só para este exemplo. Qualquer semelhança com pessoas ou atendimentos reais é coincidência.

- **Clientes:** nomes inventados, com sobrenomes como "Exemplo", "Teste" e "Fictício".
- **Protocolos:** números em sequência, sem ligação com atendimentos reais.
- **Datas, problemas, conexão e situação:** valores sorteados.
- **Banco de dados:** `meubanco`, `usuario` e `senha`, no exemplo com MySQL, são só ilustrativos. Troque pelos seus.

Não há telefones, documentos, endereços nem senhas reais.

## Como funciona

```text
   Navegador (script.js)                 Servidor (listagem.php)

1. A pessoa busca, ordena
   ou troca de página
2. Envia os parâmetros   ── POST ──>   3. Consulta os dados
5. Desenha a tabela      <── JSON ──   4. Responde com uma página
```

Por exemplo: com 25 itens por página, quem busca "joao" e clica em **Cliente** faz o `script.js` enviar:

```text
coluna=cliente&direcao=asc&length=25&pagina=1&search=joao
```

O `listagem.php` encontra 11 tickets entre os 137 e devolve apenas esses 11, em ordem alfabética de cliente.

### Entrada: o que a tela envia

| Parâmetro | Exemplo | Se não for enviado | O que faz |
|---|---|---|---|
| `coluna` | `cliente` | `dataAtualizacao` | Campo usado na ordenação |
| `direcao` | `asc` | `desc` | `asc` para crescente, `desc` para decrescente |
| `length` | `25` | `25` | Quantidade de tickets por página, de 1 a 100 |
| `pagina` | `1` | `1` | Número da página, a partir de 1 |
| `search` | `joao` | vazio | Texto buscado. Vazio traz todos os tickets |

### Saída: o que o servidor responde

| Campo | Exemplo | O que é |
|---|---|---|
| `recordsTotal` | `137` | Total de tickets em atendimento, sem considerar a busca |
| `recordsFiltered` | `11` | Total encontrado na busca, somando todas as páginas. A tela usa este número para montar a paginação |
| `data` | `[...]` | Lista com os tickets da página atual |

```json
{
  "recordsTotal": 137,
  "recordsFiltered": 11,
  "data": [
    {
      "protocolo": "2026000040",
      "cliente": "João Gonçalves Demonstração",
      "dataCriacao": "2026-03-11 14:24:00",
      "dataAtualizacao": "2026-03-12 22:48:00",
      "problema": "Upgrade de plano",
      "conexao": "Conectado",
      "situacao": "Respondido",
      "tipo": "Comercial"
    }
  ]
}
```

O exemplo mostra só um dos 11 tickets de `data`.

### Testar o servidor sem a tela

Com o servidor rodando, execute em outro terminal:

```bash
curl http://localhost:8000/listagem.php -d "coluna=cliente&direcao=asc&length=2&pagina=1&search=joao"
```

## Alterar ou remover só uma linha

Cada ticket tem dois botões:

| Botão | O que acontece na tela |
|---|---|
| **Mudar situação** | Alterna entre Aberto e Respondido. Só a célula **Situação** muda, com um destaque rápido |
| **Fechar** | Só a linha do ticket desaparece. O próximo ticket da lista entra no fim da página, e o total é corrigido |

O `script.js` envia a mudança ao `alterar.php`:

```text
protocolo=2026000040&situacao=Respondido
```

A tela só muda depois que o servidor confirma. Se houver erro, a linha fica como estava e aparece um aviso.

Estas são as funções para usar no seu código:

| Função | O que faz |
|---|---|
| `alterarLinha(ticket)` | Compara o ticket com a linha e atualiza só as células diferentes |
| `removerLinha(protocolo)` | Tira a linha e completa a página |
| `atualizarTabela()` | Redesenha a página inteira. Usada na busca, na ordenação e na troca de página |

Ao mudar a situação, a linha continua no mesmo lugar, mesmo que a ordenação ou a busca a colocasse em outro. A posição é corrigida na próxima atualização da lista.

Neste exemplo, as mudanças ficam na sessão do PHP, sem alterar o `dados.json`. Para recuperar os tickets fechados, feche o navegador ou apague o cookie `exemplo_datatable`.

## Como adaptar ao seu projeto

### Usar o seu banco de dados

O `listagem.php` é dividido em três passos, e só o segundo precisa mudar:

| Passo | O que faz | Precisa mudar? |
|---|---|---|
| 1. Entrada | Lê e confere os parâmetros | Não |
| 2. Consulta | Busca os tickets | **Sim** |
| 3. Saída | Responde em JSON | Não |

No passo 2, troque a chamada de `lerTickets()` pela sua consulta, e a busca e a ordenação que vêm depois dela, e guarde o resultado em três variáveis:

| Variável | O que guardar | Consulta |
|---|---|---|
| `$recordsTotal` | Total de tickets | `SELECT COUNT(*)` sem a busca |
| `$recordsFiltered` | Total encontrado na busca | `SELECT COUNT(*)` com `WHERE` |
| `$data` | Tickets da página atual | `SELECT` com `WHERE`, `ORDER BY` e `LIMIT` |

Há um exemplo com MySQL nos comentários do passo 2. Para gravar as mudanças, veja também o exemplo no `alterar.php`, e confira lá se o usuário está logado e pode alterar o ticket.

> **Segurança:** envie o texto da busca por consulta preparada (`?`), nunca direto no SQL. Mantenha também a lista fixa `COLUNAS`, que impede nomes de coluna inesperados na ordenação.

### Adicionar uma coluna

Para incluir a cidade, por exemplo:

1. No `listagem.php`, acrescente `'cidade'` à lista `COLUNAS`.
2. Inclua o campo `cidade` em todos os tickets, no `dados.json` ou na sua consulta.
3. No `script.js`, acrescente a coluna à lista `COLUNAS`:

```js
{ campo: 'cidade', titulo: 'Cidade' },
```

Para mudar como o valor aparece, informe também uma função em `formatar`, como já fazem as colunas de data:

```js
{ campo: 'dataCriacao', titulo: 'Data criação', formatar: formatarData },
```

### Usar outra linguagem

O HTML, o CSS e o JavaScript não dependem do PHP. A tela envia um `POST` e espera um JSON, sem saber em que linguagem o servidor foi feito. Por isso, dá para trocar os três arquivos PHP por um servidor em outra linguagem, mudando só dois endereços no `script.js`.

O seu servidor precisa responder a dois endereços:

| Endereço | Recebe | Responde em JSON |
|---|---|---|
| Listagem | `coluna`, `direcao`, `length`, `pagina`, `search` | `recordsTotal`, `recordsFiltered` e `data` |
| Alteração | `protocolo`, `situacao` | O ticket alterado, com todos os campos |

Para fazer a troca:

1. Crie os dois endereços na sua linguagem, seguindo as tabelas de [entrada](#entrada-o-que-a-tela-envia) e [saída](#saída-o-que-o-servidor-responde).
2. No início do `script.js`, coloque os novos endereços:

```js
const URL_LISTAGEM = '/api/tickets';
const URL_ALTERAR = '/api/tickets/alterar';
```

Três cuidados valem para qualquer linguagem:

- **Formato do envio:** os parâmetros chegam como um formulário comum (`application/x-www-form-urlencoded`), e não como JSON.
- **Código da resposta:** responda com HTTP 200 quando der certo. A tela trata qualquer outro código como erro.
- **Outro domínio:** se a página e o servidor estiverem em domínios ou portas diferentes, libere o acesso com CORS no servidor.

## Problemas comuns

| Mensagem na tela | O que verificar |
|---|---|
| "Abra por um servidor com PHP" | O `index.html` foi aberto direto do disco. Siga a seção [Como rodar](#como-rodar) |
| "Não foi possível carregar os tickets." | Confira se o servidor executa PHP e se a resposta do `listagem.php` é um JSON válido, na aba Rede (F12) do navegador |
| "Nenhum ticket encontrado." | A busca não achou resultados. Limpe o campo de busca |
| "Não foi possível alterar o ticket." | Veja a resposta do `alterar.php` na aba Rede (F12) |

## Código completo

Para simular o exemplo só com este README:

1. Crie uma pasta vazia.
2. Copie cada bloco abaixo para um arquivo com o nome indicado.
3. Na pasta, execute `php -S localhost:8000` e acesse <http://localhost:8000>.

Clique no nome do arquivo para ver o código. O `dados.json` daqui tem só 12 tickets, então escolha 10 itens por página para ver a paginação.

<details>
<summary><b>index.html</b>: estrutura da página</summary>

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="author" content="MHKoch, matheushkoch@gmail.com">
    <title>Lista de tickets</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <main class="caixa">
        <h1>Lista de tickets</h1>

        <div class="controles">
            <label>
                Itens por página
                <select id="itensPorPagina">
                    <option value="10">10</option>
                    <option value="25" selected>25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                </select>
            </label>
            <label>
                Buscar
                <input type="search" id="busca" placeholder="Cliente, protocolo, problema...">
            </label>
        </div>

        <div id="mensagem" class="mensagem" role="alert" hidden></div>

        <div class="tabela-rolagem">
            <table>
                <thead><tr id="cabecalho"></tr></thead>
                <tbody id="corpo"></tbody>
            </table>
        </div>

        <footer class="rodape">
            <div id="resumo" aria-live="polite"></div>
            <nav id="paginacao" class="paginacao" aria-label="Paginação"></nav>
        </footer>
    </main>

    <script src="script.js"></script>
</body>
</html>
```

</details>

<details>
<summary><b>style.css</b>: aparência</summary>

```css
/* Desenvolvedor: MHKoch <matheushkoch@gmail.com> */

:root {
    --fundo: #ecf0f5;
    --borda: #ddd;
    --texto: #333;
    --suave: #666;
    --destaque: #2b6f9e;
}

* { box-sizing: border-box; }

body {
    margin: 0;
    padding: 20px;
    background: var(--fundo);
    color: var(--texto);
    font: 14px/1.45 "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.caixa {
    padding: 15px;
    background: #fff;
    border-top: 3px solid var(--destaque);
    border-radius: 3px;
    box-shadow: 0 1px 1px rgba(0, 0, 0, .1);
}

h1 { margin: 0 0 15px; font-size: 18px; font-weight: 500; }

/* Controles */
.controles {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 15px;
}

.controles label { display: flex; align-items: center; gap: 8px; }

.controles select,
.controles input {
    min-width: 0;
    padding: 6px 10px;
    border: 1px solid #ccc;
    border-radius: 3px;
    background: #fff;
    color: inherit;
    font: inherit;
}

.controles input { width: 260px; }

/* Tabela */
.tabela-rolagem { overflow-x: auto; }

table { width: 100%; border-collapse: collapse; }

th, td {
    padding: 8px;
    border: 1px solid var(--borda);
    text-align: left;
    white-space: nowrap;
}

th { padding: 0; border-bottom-width: 2px; }

tbody tr:nth-child(odd) { background: #f9f9f9; }
tbody tr:hover { background: #eef5fa; }

.ordenar {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    padding: 8px;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-weight: bold;
    cursor: pointer;
}

.ordenar:hover { background: #f4f4f4; }

/* A seta segue o aria-sort, que o script atualiza */
.ordenar::after { content: "▲"; visibility: hidden; }
th[aria-sort="ascending"] .ordenar::after { visibility: visible; }
th[aria-sort="descending"] .ordenar::after { content: "▼"; visibility: visible; }

.aviso { padding: 25px; color: var(--suave); text-align: center; white-space: normal; }

/* Etiquetas */
.etiqueta {
    padding: 2px 8px;
    border-radius: 3px;
    background: #e4e7ea;
    font-size: 12px;
    font-weight: bold;
}

.etiqueta-conectado { background: #d5f0df; color: #17613a; }
.etiqueta-desconectado { background: #fadcd9; color: #8f2419; }

/* Ações de cada linha */
.titulo-acoes { padding: 8px; }

.acoes button {
    padding: 3px 8px;
    border: 1px solid #ccc;
    border-radius: 3px;
    background: #fff;
    color: inherit;
    font: inherit;
    font-size: 12px;
    cursor: pointer;
}

.acoes button + button { margin-left: 5px; }
.acoes button:hover { background: #eee; }
tr[aria-busy="true"] { opacity: .5; }

/* Com rolagem horizontal, os botões continuam visíveis */
@media (min-width: 601px) {
    .titulo-acoes, .acoes {
        position: sticky;
        right: 0;
        background: #fff;
        box-shadow: -1px 0 var(--borda);
    }
}

/* Destaca por um instante a célula que mudou */
.alterada { animation: destaque 1.5s; }
@keyframes destaque { from { background: #ffe58a; } }

.mensagem {
    margin-bottom: 15px;
    padding: 10px;
    border-radius: 3px;
    background: #fadcd9;
    color: #8f2419;
}

/* Rodapé */
.rodape {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    margin-top: 15px;
}

.paginacao { display: flex; }

.paginacao button {
    min-width: 36px;
    margin-left: -1px;
    padding: 6px 12px;
    border: 1px solid var(--borda);
    background: #fff;
    color: var(--destaque);
    font: inherit;
    cursor: pointer;
}

.paginacao button:hover:enabled { background: #eee; }
.paginacao button:disabled { color: #999; cursor: not-allowed; }

.paginacao button[aria-current="page"] {
    border-color: var(--destaque);
    background: var(--destaque);
    color: #fff;
}

@media (max-width: 600px) {
    body { padding: 8px; }
    .controles label:last-child, .controles input { flex: 1; }
}
```

</details>

<details>
<summary><b>script.js</b>: envia os pedidos e monta a tabela</summary>

```js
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
```

</details>

<details>
<summary><b>listagem.php</b>: devolve os tickets da página atual</summary>

```php
<?php

/* Desenvolvedor: MHKoch <matheushkoch@gmail.com> */

/*
 * LISTAGEM DE TICKETS EM ATENDIMENTO (os fechados não aparecem)
 *
 * A tela (script.js) chama este arquivo por POST sempre que alguém busca,
 * ordena ou troca de página. A resposta é um JSON só com a página pedida.
 *
 * ENTRADA (POST)
 *
 *   Parâmetro | Exemplo | Padrão          | O que faz
 *   ----------|---------|-----------------|---------------------------------------
 *   coluna    | cliente | dataAtualizacao | Campo da ordenação (ver COLUNAS)
 *   direcao   | asc     | desc            | asc = crescente, desc = decrescente
 *   length    | 25      | 25              | Quantos tickets por página (1 a 100)
 *   pagina    | 2       | 1               | Número da página, a partir de 1
 *   search    | joao    | (vazio)         | Texto buscado; vazio traz todos
 *
 * SAÍDA (JSON)
 *
 *   Campo           | Exemplo | O que é
 *   ----------------|---------|------------------------------------------------
 *   recordsTotal    | 137     | Total de tickets em atendimento, sem considerar a busca
 *   recordsFiltered | 11      | Total encontrado na busca, em todas as páginas.
 *                   |         | A tela usa este número para montar a paginação
 *   data            | [...]   | Lista só com os tickets da página pedida
 *
 *   Cada item de "data" é um ticket, com os mesmos nomes de campo de COLUNAS:
 *
 *   {
 *     "recordsTotal": 137,
 *     "recordsFiltered": 11,
 *     "data": [
 *       {
 *         "protocolo": "2026000040",
 *         "cliente": "João Gonçalves Demonstração",
 *         "dataCriacao": "2026-03-11 14:24:00",
 *         "dataAtualizacao": "2026-03-12 22:48:00",
 *         "problema": "Upgrade de plano",
 *         "conexao": "Conectado",
 *         "situacao": "Respondido",
 *         "tipo": "Comercial"
 *       }
 *     ]
 *   }
 *
 * COMO USAR O SEU BANCO
 *
 *   Altere só o PASSO 2, mais abaixo. Ele precisa preencher três variáveis:
 *   $recordsTotal, $recordsFiltered e $data.
 */

require __DIR__ . '/dados.php';

// Campos que existem em cada ticket e que a tela pode usar para ordenar
const COLUNAS = ['protocolo', 'cliente', 'dataCriacao', 'dataAtualizacao', 'problema', 'conexao', 'situacao', 'tipo'];
const LIMITE_POR_PAGINA = 100;

// Minúsculas e sem acentos, para "joao" encontrar "João"
function normalizar($texto)
{
    static $acentos = [
        'á' => 'a', 'à' => 'a', 'ã' => 'a', 'â' => 'a', 'é' => 'e', 'ê' => 'e', 'í' => 'i',
        'ó' => 'o', 'ô' => 'o', 'õ' => 'o', 'ú' => 'u', 'ü' => 'u', 'ç' => 'c',
        'Á' => 'a', 'À' => 'a', 'Ã' => 'a', 'Â' => 'a', 'É' => 'e', 'Ê' => 'e', 'Í' => 'i',
        'Ó' => 'o', 'Ô' => 'o', 'Õ' => 'o', 'Ú' => 'u', 'Ü' => 'u', 'Ç' => 'c',
    ];
    return strtolower(strtr(trim($texto), $acentos));
}

/* ==========================================================================
 * PASSO 1 - ENTRADA: lê e confere os parâmetros enviados pela tela
 * ======================================================================= */

// Só aceita colunas e direções conhecidas: nunca repasse esses valores direto a um SQL
$coluna = parametro('coluna');
if (!in_array($coluna, COLUNAS, true)) {
    $coluna = 'dataAtualizacao';
}
$sentido = strtolower(parametro('direcao')) === 'asc' ? 1 : -1;
$length = max(1, min(LIMITE_POR_PAGINA, (int) parametro('length', '25')));
$pagina = max(1, min(1000000, (int) parametro('pagina', '1'))); // teto evita estouro no cálculo do início
$search = normalizar(parametro('search'));

/* ==========================================================================
 * PASSO 2 - CONSULTA: troque este passo pela consulta ao seu banco
 *
 * Ao final, estas três variáveis precisam estar preenchidas:
 *   $recordsTotal    -> número total de tickets
 *   $recordsFiltered -> número de tickets encontrados na busca
 *   $data            -> array com os tickets da página
 *
 * Exemplo com MySQL e PDO, buscando só por cliente e protocolo:
 *
 *   $pdo = new PDO('mysql:host=localhost;dbname=meubanco;charset=utf8mb4', 'usuario', 'senha');
 *   $inicio = ($pagina - 1) * $length;
 *   $ordem = $sentido === 1 ? 'ASC' : 'DESC';
 *   $termo = '%' . parametro('search') . '%';
 *   $where = "WHERE situacao <> 'Fechado' AND (cliente LIKE ? OR protocolo LIKE ?)";
 *
 *   // 1. Total geral
 *   $recordsTotal = (int) $pdo->query("SELECT COUNT(*) FROM tickets WHERE situacao <> 'Fechado'")->fetchColumn();
 *
 *   // 2. Total encontrado na busca
 *   $consulta = $pdo->prepare("SELECT COUNT(*) FROM tickets $where");
 *   $consulta->execute([$termo, $termo]);
 *   $recordsFiltered = (int) $consulta->fetchColumn();
 *
 *   // 3. Tickets da página: é aqui que entra o resultado da consulta.
 *   //    Se a coluna tiver outro nome no banco, use AS: nome_cliente AS cliente
 *   $consulta = $pdo->prepare(
 *       "SELECT protocolo, cliente, dataCriacao, dataAtualizacao, problema, conexao, situacao, tipo
 *        FROM tickets $where
 *        ORDER BY $coluna $ordem
 *        LIMIT $inicio, $length"
 *   );
 *   $consulta->execute([$termo, $termo]);
 *   $data = $consulta->fetchAll(PDO::FETCH_ASSOC);
 *
 * O texto da busca vai sempre no "?", nunca direto no SQL. As outras variáveis
 * podem ir no SQL porque o PASSO 1 já garantiu valores seguros.
 * ======================================================================= */

// Aqui, o "banco" é um JSON fictício, lido pelo dados.php. Ficam só os não fechados
$tickets = array_filter(lerTickets(), function ($ticket) {
    return $ticket['situacao'] !== 'Fechado';
});

// Busca (no banco: WHERE)
$encontrados = $tickets;
if ($search !== '') {
    $encontrados = array_filter($tickets, function ($ticket) use ($search) {
        foreach (COLUNAS as $campo) {
            if (strpos(normalizar($ticket[$campo]), $search) !== false) {
                return true;
            }
        }
        return false;
    });
}

// Ordenação (no banco: ORDER BY)
usort($encontrados, function ($a, $b) use ($coluna, $sentido) {
    return $sentido * strcmp(normalizar($a[$coluna]), normalizar($b[$coluna]));
});

$recordsTotal = count($tickets);
$recordsFiltered = count($encontrados);

// Página pedida (no banco: LIMIT). Ex.: página 2 com 25 por página começa no 26º ticket
$inicio = ($pagina - 1) * $length;
$data = array_slice($encontrados, $inicio, $length);

/* ==========================================================================
 * PASSO 3 - SAÍDA: devolve o JSON para a tela (não precisa alterar)
 * ======================================================================= */

echo json_encode([
    'recordsTotal' => $recordsTotal,
    'recordsFiltered' => $recordsFiltered,
    'data' => $data,
], JSON_UNESCAPED_UNICODE);
```

</details>

<details>
<summary><b>alterar.php</b>: muda a situação de um ticket</summary>

```php
<?php

/* Desenvolvedor: MHKoch <matheushkoch@gmail.com> */

/*
 * ALTERA A SITUAÇÃO DE UM TICKET
 *
 * ENTRADA (POST)
 *   protocolo | 2026000040 | Ticket que será alterado
 *   situacao  | Respondido | Aberto, Respondido ou Fechado
 *
 * SAÍDA (JSON)
 *   O ticket já alterado, com os mesmos campos da listagem. A tela usa esse
 *   retorno para mexer só na linha dele.
 *
 *   Em caso de erro: { "erro": "mensagem" }, com código HTTP 400, 404 ou 500.
 */

require __DIR__ . '/dados.php';

const SITUACOES = ['Aberto', 'Respondido', 'Fechado'];

$protocolo = parametro('protocolo');
$situacao = parametro('situacao');

if (!in_array($situacao, SITUACOES, true)) {
    responderErro(400, 'Situação inválida.');
}

$tickets = lerTickets();
$posicao = array_search($protocolo, array_column($tickets, 'protocolo'), true);
if ($posicao === false) {
    responderErro(404, 'Ticket não encontrado.');
}

/*
 * Com MySQL e PDO, a gravação seria:
 *
 *   $consulta = $pdo->prepare('UPDATE tickets SET situacao = ? WHERE protocolo = ?');
 *   $consulta->execute([$situacao, $protocolo]);
 *
 * Em um sistema real, confira antes se o usuário está logado e pode alterar o ticket.
 */
salvarSituacao($protocolo, $situacao);

$tickets[$posicao]['situacao'] = $situacao;
echo json_encode($tickets[$posicao], JSON_UNESCAPED_UNICODE);
```

</details>

<details>
<summary><b>dados.php</b>: funções usadas pelos outros dois arquivos PHP</summary>

```php
<?php

/* Desenvolvedor: MHKoch <matheushkoch@gmail.com> */

/*
 * Funções usadas por listagem.php e alterar.php.
 *
 * Os tickets vêm do dados.json. As alterações ficam na sessão de cada
 * visitante, então o arquivo nunca muda e tudo volta ao início quando o
 * navegador é fechado. Com um banco de dados, a sessão não é necessária.
 */

// Nome próprio, para não misturar com a sessão de outro sistema no mesmo endereço
session_name('exemplo_datatable');
session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Strict']);

header('Content-Type: application/json; charset=utf-8');

// Parâmetro de texto enviado por POST; ignora valores inesperados, como arrays
function parametro($nome, $padrao = '')
{
    $valor = $_POST[$nome] ?? $padrao;
    return is_string($valor) ? $valor : $padrao;
}

function responderErro($codigo, $mensagem)
{
    http_response_code($codigo);
    echo json_encode(['erro' => $mensagem], JSON_UNESCAPED_UNICODE);
    exit;
}

// Todos os tickets, já com as alterações feitas pelo visitante
function lerTickets()
{
    $conteudo = @file_get_contents(__DIR__ . '/dados.json');
    $tickets = $conteudo === false ? null : json_decode($conteudo, true);
    if (!is_array($tickets)) {
        responderErro(500, 'Não foi possível ler os dados.');
    }

    $situacoes = $_SESSION['situacoes'] ?? [];
    foreach ($tickets as &$ticket) {
        $ticket['situacao'] = $situacoes[$ticket['protocolo']] ?? $ticket['situacao'];
    }
    return $tickets;
}

function salvarSituacao($protocolo, $situacao)
{
    $_SESSION['situacoes'][$protocolo] = $situacao;
}
```

</details>

<details>
<summary><b>dados.json</b>: 12 tickets fictícios</summary>

```json
[
  {"protocolo": "2026000001", "cliente": "João Souza Teste", "dataCriacao": "2026-03-02 13:46:00", "dataAtualizacao": "2026-03-05 06:33:00", "problema": "Quedas frequentes", "conexao": "Conectado", "situacao": "Aberto", "tipo": "Suporte"},
  {"protocolo": "2026000002", "cliente": "Luíza da Silva Exemplo", "dataCriacao": "2026-03-02 20:15:00", "dataAtualizacao": "2026-03-04 12:07:00", "problema": "Sem conexão", "conexao": "Desconectado", "situacao": "Aberto", "tipo": "Suporte"},
  {"protocolo": "2026000003", "cliente": "Bruno da Silva Teste", "dataCriacao": "2026-03-03 03:38:00", "dataAtualizacao": "2026-03-03 08:29:00", "problema": "Wi-Fi com sinal fraco", "conexao": "Desconectado", "situacao": "Aberto", "tipo": "Suporte"},
  {"protocolo": "2026000004", "cliente": "Camila da Silva Modelo", "dataCriacao": "2026-03-03 07:41:00", "dataAtualizacao": "2026-03-05 02:49:00", "problema": "Upgrade de plano", "conexao": "Conectado", "situacao": "Aberto", "tipo": "Comercial"},
  {"protocolo": "2026000005", "cliente": "Márcia Souza Teste", "dataCriacao": "2026-03-03 17:26:00", "dataAtualizacao": "2026-03-06 04:07:00", "problema": "Quedas frequentes", "conexao": "Conectado", "situacao": "Respondido", "tipo": "Suporte"},
  {"protocolo": "2026000006", "cliente": "Luíza Gonçalves Exemplo", "dataCriacao": "2026-03-04 03:14:00", "dataAtualizacao": "2026-03-06 11:01:00", "problema": "Quedas frequentes", "conexao": "Desconectado", "situacao": "Aberto", "tipo": "Suporte"},
  {"protocolo": "2026000007", "cliente": "Bruno Gonçalves Amostra", "dataCriacao": "2026-03-04 13:06:00", "dataAtualizacao": "2026-03-04 17:15:00", "problema": "Upgrade de plano", "conexao": "Conectado", "situacao": "Respondido", "tipo": "Comercial"},
  {"protocolo": "2026000008", "cliente": "Rafael Souza Teste", "dataCriacao": "2026-03-04 19:31:00", "dataAtualizacao": "2026-03-05 16:03:00", "problema": "Wi-Fi com sinal fraco", "conexao": "Conectado", "situacao": "Respondido", "tipo": "Suporte"},
  {"protocolo": "2026000009", "cliente": "Tiago Souza Exemplo", "dataCriacao": "2026-03-05 04:43:00", "dataAtualizacao": "2026-03-06 14:35:00", "problema": "Segunda via da fatura", "conexao": "Conectado", "situacao": "Aberto", "tipo": "Financeiro"},
  {"protocolo": "2026000010", "cliente": "Diego Araújo Exemplo", "dataCriacao": "2026-03-05 07:46:00", "dataAtualizacao": "2026-03-07 11:32:00", "problema": "Segunda via da fatura", "conexao": "Conectado", "situacao": "Aberto", "tipo": "Financeiro"},
  {"protocolo": "2026000011", "cliente": "Otávio Martins Teste", "dataCriacao": "2026-03-05 17:32:00", "dataAtualizacao": "2026-03-07 08:44:00", "problema": "Segunda via da fatura", "conexao": "Conectado", "situacao": "Respondido", "tipo": "Financeiro"},
  {"protocolo": "2026000012", "cliente": "Diego Souza Exemplo", "dataCriacao": "2026-03-05 18:57:00", "dataAtualizacao": "2026-03-08 04:22:00", "problema": "Internet lenta", "conexao": "Conectado", "situacao": "Respondido", "tipo": "Suporte"}
]
```

</details>
