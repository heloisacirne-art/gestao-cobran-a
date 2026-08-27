import * as XLSX from "xlsx";
import { looksLikePhone, normalizeCpfCnpj, parseBRDate, parseBRNumber } from "./format";

/**
 * Parser do "Relatório de Títulos e Cheques a Receber" exportado do Movere.
 *
 * Validado contra um arquivo .xlsx real (relatório 310) recebido em 25/08/2026.
 * A planilha exportada pelo Movere usa células mescladas: cada coluna "lógica"
 * (Estab, Título, Vencto, ...) ocupa a primeira posição de um bloco de várias
 * colunas físicas, com o restante do bloco vindo vazio/null no array de linha
 * — daí os índices em COL não serem sequenciais.
 *
 * Layout observado (uma planilha "multi-seção", não uma tabela plana):
 * - Bloco de metadados/filtros no topo (título do relatório, filtros usados, data/hora
 *   de geração) — linhas cujo valor na coluna Título (COL.TITULO) vem vazio, então são
 *   descartadas naturalmente pelo mesmo caminho das linhas de subtotal.
 * - Linha de cabeçalho de colunas (Estab, Sr, Título, PC, Portador, ...) — pode se repetir por página, é ignorada.
 * - Linha de cabeçalho de cliente: uma única célula de texto no formato
 *   "<código> - <nome> - <nome ou vazio> - <CPF/CNPJ> - <telefone ou vazio> - Situação Crédito: <texto ou vazio>"
 * - Uma ou mais linhas de detalhe (um título/parcela por linha) pertencentes ao cliente atual.
 * - Uma linha de subtotal do cliente (só números nas últimas colunas, sem título/portador) — ignorada.
 * - No fim do relatório: seções de totais/resumo ("Total de Títulos...", "Resumo por Portador",
 *   "Cheques a Receber", "Resumo de Portador Por Estabelecimento") — o parser para de processar
 *   linhas de detalhe ao encontrar qualquer uma delas.
 */

const COL = {
  ESTAB: 0,
  SR: 3,
  TITULO: 5,
  PARCELA: 8,
  PORTADOR: 11,
  VENDEDOR: 22,
  EMISSAO: 26,
  VENCTO: 30,
  DIAS: 35,
  NOSSO_NUMERO: 38,
  SALDO_REC: 48,
  MULTA: 51,
  VLR_MORA: 53,
  DESC_ABAT: 56,
  VALOR_DESPESAS: 60,
  TOT_REC: 63,
  STATUS: 68,
  ESTAGIO: 70,
} as const;

const END_OF_SECTION_PREFIXES = [
  "Total de Títulos",
  "Total de Titulos",
  "Resumo por Portador",
  "Cheques a Receber",
  "Resumo de Portador Por Estabelecimento",
  "Total Geral",
];

export interface ParsedClient {
  code: string;
  name: string;
  cpfCnpj: string;
  phone: string | null;
  creditSituation: string | null;
}

export interface ParsedInvoice {
  clientCpfCnpj: string;
  titulo: string;
  parcela: string;
  portador: string | null;
  vendedor: string | null;
  emissao: Date;
  vencimento: Date;
  nossoNumero: string | null;
  saldoRec: number;
  multa: number;
  vlrMora: number;
  descAbat: number;
  valorDespesas: number;
  totRec: number;
  status: string;
  estagio: number | null;
}

export interface ParseResult {
  clients: ParsedClient[];
  invoices: ParsedInvoice[];
  issues: string[];
  rowCount: number;
}

function cellToString(cell: unknown): string {
  if (cell === null || cell === undefined) return "";
  return String(cell).trim();
}

function isBlankRow(row: unknown[]): boolean {
  return row.every((cell) => cellToString(cell) === "");
}

function isColumnHeaderRow(row: unknown[]): boolean {
  return cellToString(row[COL.ESTAB]) === "Estab" && cellToString(row[COL.TITULO]) === "Título";
}

function matchesEndOfSection(firstCell: string): boolean {
  return END_OF_SECTION_PREFIXES.some((prefix) => firstCell.startsWith(prefix));
}

const CPF_OR_CNPJ_RE = /\d{3}\.\d{3}\.\d{3}-\d{2}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/;

function stripDashPadding(value: string): string {
  return value.replace(/^[\s-]+|[\s-]+$/g, "");
}

/**
 * Uma linha de cabeçalho de cliente é uma única célula de texto livre no
 * formato "<código> - <segmento> - <segmento> - ... - Situação Crédito: <texto>",
 * onde alguns segmentos (nome fantasia, telefone) podem vir vazios — o que torna
 * a posição dos segmentos após o CPF/CNPJ pouco confiável. Por isso o CPF/CNPJ
 * é localizado por regex diretamente no texto bruto, em vez de por posição.
 */
function tryParseClientHeaderRow(row: unknown[], issues: string[]): ParsedClient | null {
  const raw = cellToString(row[0]);
  if (!raw.includes("Situação Crédito")) return null;

  const situacaoIdx = raw.indexOf("Situação Crédito:");
  const beforeSituacao = raw.slice(0, situacaoIdx);
  const creditSituationRaw = raw.slice(situacaoIdx + "Situação Crédito:".length).trim();

  const cpfMatch = beforeSituacao.match(CPF_OR_CNPJ_RE);
  if (!cpfMatch || cpfMatch.index === undefined) {
    issues.push(`Não foi possível encontrar CPF/CNPJ na linha de cliente: "${raw}"`);
    return null;
  }
  const cpfCnpj = normalizeCpfCnpj(cpfMatch[0]);

  const beforeCpf = beforeSituacao.slice(0, cpfMatch.index);
  const afterCpf = beforeSituacao.slice(cpfMatch.index + cpfMatch[0].length);

  // segments[0] = código do cliente, segments[1] = nome — posições confiáveis
  // mesmo quando segmentos posteriores (nome fantasia) vêm vazios.
  const beforeSegments = beforeCpf.split(" - ").map((s) => s.trim());
  const code = beforeSegments[0];
  if (!code || !/^\d+$/.test(code)) {
    issues.push(`Linha de cliente sem código numérico reconhecível: "${raw}"`);
    return null;
  }

  const name = beforeSegments[1] || "";
  if (!name) {
    issues.push(`Linha de cliente sem nome reconhecível: "${raw}"`);
  }

  const phoneCandidate = stripDashPadding(afterCpf).trim();
  const phone = phoneCandidate && looksLikePhone(phoneCandidate) ? phoneCandidate : null;

  return {
    code,
    name,
    cpfCnpj,
    phone,
    creditSituation: creditSituationRaw || null,
  };
}

function tryParseInvoiceRow(row: unknown[]): ParsedInvoice | { error: string } | null {
  const titulo = cellToString(row[COL.TITULO]);
  if (!titulo) return null;

  const emissao = parseBRDate(row[COL.EMISSAO]);
  const vencimento = parseBRDate(row[COL.VENCTO]);
  const saldoRec = parseBRNumber(row[COL.SALDO_REC]);
  const totRec = parseBRNumber(row[COL.TOT_REC]);

  if (!vencimento || saldoRec === null || totRec === null) {
    // Tem "Título" preenchido mas não parece uma linha de detalhe válida — não é
    // necessariamente um erro (pode ser outro tipo de linha usando a coluna 2
    // por coincidência), então é reportado como issue em vez de lançar.
    return { error: `Linha com "Título"="${titulo}" mas sem vencimento/saldo válidos.` };
  }

  return {
    clientCpfCnpj: "", // preenchido pelo chamador, que conhece o cliente atual
    titulo,
    parcela: cellToString(row[COL.PARCELA]),
    portador: cellToString(row[COL.PORTADOR]) || null,
    vendedor: cellToString(row[COL.VENDEDOR]) || null,
    emissao: emissao ?? vencimento,
    vencimento,
    nossoNumero: cellToString(row[COL.NOSSO_NUMERO]) || null,
    saldoRec,
    multa: parseBRNumber(row[COL.MULTA]) ?? 0,
    vlrMora: parseBRNumber(row[COL.VLR_MORA]) ?? 0,
    descAbat: parseBRNumber(row[COL.DESC_ABAT]) ?? 0,
    valorDespesas: parseBRNumber(row[COL.VALOR_DESPESAS]) ?? 0,
    totRec,
    status: cellToString(row[COL.STATUS]) || "Aberto",
    estagio: parseBRNumber(row[COL.ESTAGIO]),
  };
}

export function parseMovereRows(rows: unknown[][]): ParseResult {
  const clientsByCpfCnpj = new Map<string, ParsedClient>();
  const invoices: ParsedInvoice[] = [];
  const issues: string[] = [];

  let currentClient: ParsedClient | null = null;
  let stopped = false;

  for (const row of rows) {
    if (stopped) break;
    if (isBlankRow(row)) continue;
    if (isColumnHeaderRow(row)) continue;

    const firstCell = cellToString(row[0]);
    if (matchesEndOfSection(firstCell)) {
      stopped = true;
      break;
    }

    const clientHeader = tryParseClientHeaderRow(row, issues);
    if (clientHeader) {
      currentClient = clientHeader;
      clientsByCpfCnpj.set(clientHeader.cpfCnpj, clientHeader);
      continue;
    }

    const invoiceResult = tryParseInvoiceRow(row);
    if (invoiceResult === null) {
      // Linha de subtotal ou outra linha irrelevante — ignora silenciosamente.
      continue;
    }
    if ("error" in invoiceResult) {
      issues.push(invoiceResult.error);
      continue;
    }
    if (!currentClient) {
      issues.push(
        `Título "${invoiceResult.titulo}" encontrado antes de qualquer cabeçalho de cliente — ignorado.`
      );
      continue;
    }

    invoices.push({ ...invoiceResult, clientCpfCnpj: currentClient.cpfCnpj });
  }

  return { clients: Array.from(clientsByCpfCnpj.values()), invoices, issues, rowCount: rows.length };
}

export function parseMovereWorkbook(buffer: ArrayBuffer | Buffer): ParseResult {
  const workbook = XLSX.read(buffer, { cellDates: true });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: null });
  return parseMovereRows(rows);
}
