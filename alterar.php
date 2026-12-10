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
