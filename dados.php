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
