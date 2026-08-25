/**
 * Amostra do "Relatório de Títulos e Cheques a Receber" do Movere, transcrita
 * manualmente do PDF/print recebido em 2026-08-25 (4 clientes, 12 títulos,
 * R$ 60.873,20 no total). Usada para testar o parser enquanto o arquivo
 * .xlsx real não é obtido — ver aviso em parser.ts.
 */
export const sampleReportRows: (string | number | null)[][] = [
  ["Estab", "Sr", "Título", "PC", "Portador", "VD", "Emissão", "Vencto", "Dias", "Nosso Num.", "Saldo Rec", "Multa", "Vlr Mora", "Desc/Abat", "Valor Despesas", "Tot Rec", "Status", "Estág."],

  ["295862 - ANUBIO DE MELO GONZAGA - ANUBIO DE MELO GONZAGA - 444.523.904-63 - 843 21475-6684 - Situação Crédito: ", null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
  ["01 - MT", "TR", "285", "1", "BOLETO ITAU", "JOSE", "05/01/26", "04/02/26", "175", "122282087", "727,75", "0,00", "246,22", "0,00", "0,00", "973,97", "Aberto", "1"],
  ["01 - MT", "TR", "285", "2", "BOLETO ITAU", "JOSE", "05/01/26", "06/03/26", "145", "122282095", "727,75", "0,00", "198,76", "0,00", "0,00", "926,51", "Aberto", "1"],
  ["01 - MT", "TR", "285", "3", "BOLETO ITAU", "JOSE", "05/01/26", "06/04/26", "114", "122282103", "727,75", "0,00", "152,14", "0,00", "0,00", "879,89", "Aberto", "1"],
  ["01 - MT", "TR", "285", "4", "BOLETO ITAU", "JOSE", "05/01/26", "05/05/26", "85", "122282111", "727,75", "0,00", "110,66", "0,00", "0,00", "838,41", "Aberto", "1"],
  [null, null, null, null, null, null, null, null, null, null, "2.911,00", "0,00", "707,78", "0,00", "0,00", "3.618,78", null, null],

  ["344806 - GERCYER GOMES COSTA FERREIRA - GERCYER GOMES COSTA FERREIRA - 023.711.964-10 - 84 99634-4373 - Situação Crédito: ", null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
  ["01 - MT", "TR", "512", "1", "BOLETO ITAU", "JOSE", "27/04/26", "27/05/26", "63", "122386201", "1.218,50", "0,00", "134,78", "0,00", "0,00", "1.353,28", "Aberto", "1"],
  ["01 - MT", "TR", "512", "2", "BOLETO ITAU", "JOSE", "27/04/26", "26/06/26", "33", "122386219", "1.218,50", "0,00", "68,84", "0,00", "0,00", "1.287,34", "Aberto", "1"],
  [null, null, null, null, null, null, null, null, null, null, "2.437,00", "0,00", "203,62", "0,00", "0,00", "2.640,62", null, null],

  ["152 - L CIRNE & CIA LTDA - L CIRNE & CIA LTDA - 08.064.511/0007-74 - 84 3215-1480 - Situação Crédito: Em Análise", null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
  ["01 - MT", "1", "27228", "1", "BOLETO ITAU", "JOSE", "07/01/26", "06/02/26", "173", "122283028", "7.596,40", "0,00", "2.536,30", "0,00", "0,00", "10.132,70", "Aberto", "1"],
  ["01 - MT", "1", "27236", "1", "BOLETO ITAU", "JOSE", "08/01/26", "07/02/26", "172", "122284158", "6.420,36", "0,00", "2.129,39", "0,00", "0,00", "8.549,75", "Aberto", "1"],
  ["01 - MT", "1", "27261", "1", "BOLETO ITAU", "JOSE", "13/01/26", "12/02/26", "167", "122287698", "5.182,08", "0,00", "1.661,48", "0,00", "0,00", "6.843,56", "Aberto", "1"],
  ["01 - MT", "1", "27299", "1", "BOLETO ITAU", "JOSE", "20/01/26", "19/02/26", "160", "122293480", "13.080,06", "0,00", "3.993,54", "0,00", "0,00", "17.073,60", "Aberto", "1"],
  ["01 - MT", "1", "27361", "1", "BOLETO ITAU", "JOSE", "04/02/26", "06/03/26", "145", "122307355", "9.139,92", "0,00", "2.496,23", "0,00", "0,00", "11.636,15", "Aberto", "1"],
  [null, null, null, null, null, null, null, null, null, null, "41.418,82", "0,00", "12.816,94", "0,00", "0,00", "54.235,76", null, null],

  ["527333 - MARCOS OLIVEIORA DA SILVA - - 113.957.644-50 - Situação Crédito: Em Análise", null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null],
  ["01 - MT", "1", "27800", "1", "BOLETO ITAU", "JOSE", "18/05/26", "17/06/26", "42", "122402594", "352,50", "0,00", "25,54", "0,00", "0,00", "378,04", "Aberto", "1"],
  [null, null, null, null, null, null, null, null, null, null, "352,50", "0,00", "25,54", "0,00", "0,00", "378,04", null, null],

  ["Total de Títulos/Cheques Vencidos", "47.119,32", "100,00%", "12 Título/Cheque (s)", null, null, null, null, null, null, null, null, null, null, null, null, null, null],
  ["Total de Títulos/Cheques a Vencer", "0,00", "0,00%", "0 Título/Cheque (s)", null, null, null, null, null, null, null, null, null, null, null, null, null, null],
  ["Resumo por Portador", "Saldo Receber", "Multa", "Valor Mora", "Desc./Abat.", "Valor Despesas", "Total Receber", null, null, null, null, null, null, null, null, null, null, null],
];
