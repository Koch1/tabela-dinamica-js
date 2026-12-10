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
