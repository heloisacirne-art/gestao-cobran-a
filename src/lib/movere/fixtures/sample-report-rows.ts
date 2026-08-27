/**
 * Amostra do "Relatório de Títulos e Cheques a Receber" do Movere, no layout
 * real de células do .xlsx exportado (colunas mescladas, com lacunas — ver
 * COL em parser.ts), validado contra um arquivo real recebido em 25/08/2026.
 * Inclui o bloco de metadados/filtros do topo e o rodapé de totais, para
 * cobrir os mesmos casos que o parser precisa ignorar no arquivo real.
 * Dados de cliente fictícios; estrutura e posições de coluna são fiéis.
 */

type Row = (string | number | null)[];

const ROW_LEN = 79;

function row(values: Record<number, string | number | null>): Row {
  const arr: Row = new Array(ROW_LEN).fill(null);
  for (const [idx, value] of Object.entries(values)) {
    arr[Number(idx)] = value;
  }
  return arr;
}

function clientHeaderRow(text: string): Row {
  return row({ 0: text });
}

function detailRow(fields: {
  estab: string;
  sr: string;
  titulo: string;
  parcela: number;
  portador: string;
  vendedor: string;
  emissao: string;
  vencto: string;
  dias: number;
  nossoNumero: string;
  saldoRec: number;
  multa: number;
  vlrMora: number;
  descAbat: number;
  valorDespesas: number;
  totRec: number;
  status: string;
  estagio: number;
}): Row {
  return row({
    0: fields.estab,
    3: fields.sr,
    5: fields.titulo,
    8: fields.parcela,
    11: fields.portador,
    22: fields.vendedor,
    26: fields.emissao,
    30: fields.vencto,
    35: fields.dias,
    38: fields.nossoNumero,
    48: fields.saldoRec,
    51: fields.multa,
    53: fields.vlrMora,
    56: fields.descAbat,
    60: fields.valorDespesas,
    63: fields.totRec,
    68: fields.status,
    70: fields.estagio,
  });
}

function subtotalRow(fields: {
  saldoRec: number;
  multa: number;
  vlrMora: number;
  descAbat: number;
  valorDespesas: number;
  totRec: number;
}): Row {
  return row({
    0: "",
    3: "",
    5: "",
    8: "",
    11: "",
    22: "",
    26: "",
    30: "",
    35: "",
    38: "",
    48: fields.saldoRec,
    51: fields.multa,
    53: fields.vlrMora,
    56: fields.descAbat,
    60: fields.valorDespesas,
    63: fields.totRec,
    68: "",
    70: "",
  });
}

const columnHeaderRow: Row = row({
  0: "Estab",
  1: "",
  2: "",
  3: "Sr",
  4: "",
  5: "Título",
  6: "",
  7: "",
  8: "PC",
  9: "",
  10: "",
  11: "Portador",
  22: "VD",
  26: "Emissão",
  30: "Vencto",
  35: "Dias",
  38: "Nosso Num.",
  48: "Saldo Rec",
  51: "Multa",
  53: "Vlr Mora",
  56: "Desc/Abat",
  60: "Valor Despesas",
  63: "Tot Rec",
  68: "Status",
  70: "Estág.",
});

export const sampleReportRows: Row[] = [
  // Bloco de metadados/filtros do topo — Título (col 5) vem vazio nessas linhas.
  row({ 0: "Financeiro", 50: "Data: 25/08/2026" }),
  row({ 0: "CIRNE PNEUS COMERCIO E SERVICOS", 50: "Hora: 16:10:06 " }),
  row({ 0: "Relatório de Títulos e Cheques a Receber " }),
  row({ 0: "Filtros Utilizados:" }),
  row({ 2: "Vencimento Inicial: 01/01/2026", 19: "Vencimento Final: 30/06/2026" }),
  row({ 2: "Cliente: Todos", 19: "Exibir: Relatório de Títulos e Cheques / Em todas as situações" }),

  columnHeaderRow,

  clientHeaderRow(
    "295862 - ANUBIO DE MELO GONZAGA - ANUBIO DE MELO GONZAGA - 444.523.904-63 - 843 21475-6684 - Situação Crédito: "
  ),
  detailRow({
    estab: "01 - MT",
    sr: "TR",
    titulo: "285",
    parcela: 1,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "05/01/26",
    vencto: "04/02/26",
    dias: 175,
    nossoNumero: "122282087",
    saldoRec: 727.75,
    multa: 0,
    vlrMora: 246.22,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 973.97,
    status: "Aberto",
    estagio: 1,
  }),
  detailRow({
    estab: "01 - MT",
    sr: "TR",
    titulo: "285",
    parcela: 2,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "05/01/26",
    vencto: "06/03/26",
    dias: 145,
    nossoNumero: "122282095",
    saldoRec: 727.75,
    multa: 0,
    vlrMora: 198.76,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 926.51,
    status: "Aberto",
    estagio: 1,
  }),
  detailRow({
    estab: "01 - MT",
    sr: "TR",
    titulo: "285",
    parcela: 3,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "05/01/26",
    vencto: "06/04/26",
    dias: 114,
    nossoNumero: "122282103",
    saldoRec: 727.75,
    multa: 0,
    vlrMora: 152.14,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 879.89,
    status: "Aberto",
    estagio: 1,
  }),
  detailRow({
    estab: "01 - MT",
    sr: "TR",
    titulo: "285",
    parcela: 4,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "05/01/26",
    vencto: "05/05/26",
    dias: 85,
    nossoNumero: "122282111",
    saldoRec: 727.75,
    multa: 0,
    vlrMora: 110.66,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 838.41,
    status: "Aberto",
    estagio: 1,
  }),
  subtotalRow({ saldoRec: 2911.0, multa: 0, vlrMora: 707.78, descAbat: 0, valorDespesas: 0, totRec: 3618.78 }),

  clientHeaderRow(
    "344806 - GERCYER GOMES COSTA FERREIRA - GERCYER GOMES COSTA FERREIRA - 023.711.964-10 - 84 99634-4373 - Situação Crédito: "
  ),
  detailRow({
    estab: "01 - MT",
    sr: "TR",
    titulo: "512",
    parcela: 1,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "27/04/26",
    vencto: "27/05/26",
    dias: 63,
    nossoNumero: "122386201",
    saldoRec: 1218.5,
    multa: 0,
    vlrMora: 134.78,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 1353.28,
    status: "Aberto",
    estagio: 1,
  }),
  detailRow({
    estab: "01 - MT",
    sr: "TR",
    titulo: "512",
    parcela: 2,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "27/04/26",
    vencto: "26/06/26",
    dias: 33,
    nossoNumero: "122386219",
    saldoRec: 1218.5,
    multa: 0,
    vlrMora: 68.84,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 1287.34,
    status: "Aberto",
    estagio: 1,
  }),
  subtotalRow({ saldoRec: 2437.0, multa: 0, vlrMora: 203.62, descAbat: 0, valorDespesas: 0, totRec: 2640.62 }),

  clientHeaderRow(
    "152 - L CIRNE & CIA LTDA - L CIRNE & CIA LTDA - 08.064.511/0007-74 - 84 3215-1480 - Situação Crédito: Em Análise"
  ),
  detailRow({
    estab: "01 - MT",
    sr: "1",
    titulo: "27228",
    parcela: 1,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "07/01/26",
    vencto: "06/02/26",
    dias: 173,
    nossoNumero: "122283028",
    saldoRec: 7596.4,
    multa: 0,
    vlrMora: 2536.3,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 10132.7,
    status: "Aberto",
    estagio: 1,
  }),
  detailRow({
    estab: "01 - MT",
    sr: "1",
    titulo: "27236",
    parcela: 1,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "08/01/26",
    vencto: "07/02/26",
    dias: 172,
    nossoNumero: "122284158",
    saldoRec: 6420.36,
    multa: 0,
    vlrMora: 2129.39,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 8549.75,
    status: "Aberto",
    estagio: 1,
  }),
  detailRow({
    estab: "01 - MT",
    sr: "1",
    titulo: "27261",
    parcela: 1,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "13/01/26",
    vencto: "12/02/26",
    dias: 167,
    nossoNumero: "122287698",
    saldoRec: 5182.08,
    multa: 0,
    vlrMora: 1661.48,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 6843.56,
    status: "Aberto",
    estagio: 1,
  }),
  detailRow({
    estab: "01 - MT",
    sr: "1",
    titulo: "27299",
    parcela: 1,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "20/01/26",
    vencto: "19/02/26",
    dias: 160,
    nossoNumero: "122293480",
    saldoRec: 13080.06,
    multa: 0,
    vlrMora: 3993.54,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 17073.6,
    status: "Aberto",
    estagio: 1,
  }),
  detailRow({
    estab: "01 - MT",
    sr: "1",
    titulo: "27361",
    parcela: 1,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "04/02/26",
    vencto: "06/03/26",
    dias: 145,
    nossoNumero: "122307355",
    saldoRec: 9139.92,
    multa: 0,
    vlrMora: 2496.23,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 11636.15,
    status: "Aberto",
    estagio: 1,
  }),
  subtotalRow({ saldoRec: 41418.82, multa: 0, vlrMora: 12816.94, descAbat: 0, valorDespesas: 0, totRec: 54235.76 }),

  clientHeaderRow(
    "527333 - MARCOS OLIVEIORA DA SILVA -  - 113.957.644-50 - Situação Crédito: Em Análise"
  ),
  detailRow({
    estab: "01 - MT",
    sr: "1",
    titulo: "27800",
    parcela: 1,
    portador: "BOLETO ITAU",
    vendedor: "JOSE",
    emissao: "18/05/26",
    vencto: "17/06/26",
    dias: 42,
    nossoNumero: "122402594",
    saldoRec: 352.5,
    multa: 0,
    vlrMora: 25.54,
    descAbat: 0,
    valorDespesas: 0,
    totRec: 378.04,
    status: "Aberto",
    estagio: 1,
  }),
  subtotalRow({ saldoRec: 352.5, multa: 0, vlrMora: 25.54, descAbat: 0, valorDespesas: 0, totRec: 378.04 }),

  row({}),

  // Rodapé de totais/resumo — o parser deve parar antes de interpretar essas linhas.
  row({ 0: "Cheques a Receber" }),
  row({ 0: "Total de Títulos/Cheques Vencidos", 12: 47119.32 }),
  row({ 0: "Total de Títulos/Cheques a Vencer", 12: 0 }),
  row({ 0: "Resumo por Portador", 14: "Saldo Receber" }),
];
