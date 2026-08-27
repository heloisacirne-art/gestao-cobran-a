import type { ImportBatch, PrismaClient } from "@prisma/client";
import { parseMovereWorkbook } from "./parser";

export interface ImportSummary {
  batch: ImportBatch;
  issues: string[];
}

/**
 * Importa um workbook .xlsx do relatório Movere: faz upsert de clientes e
 * títulos, e infere como "fechado" (pago/baixado) qualquer título que estava
 * aberto e não apareceu neste novo relatório — o relatório do Movere só lista
 * títulos em aberto, então ausência = quitado.
 */
export async function importMovereWorkbook(
  prisma: PrismaClient,
  params: { buffer: ArrayBuffer | Buffer; fileName: string; importedById: string }
): Promise<ImportSummary> {
  const parsed = parseMovereWorkbook(params.buffer);
  const importedAt = new Date();

  const totalOpenBalance = parsed.invoices.reduce((sum, i) => sum + i.totRec, 0);

  const batch = await prisma.$transaction(
    async (tx) => {
      // Criado antes dos títulos por causa da FK invoice.importBatchId; os
      // contadores que só são conhecidos depois (invoicesClosed) são
      // atualizados no final desta mesma transação.
      const batchDraft = await tx.importBatch.create({
        data: {
          importedAt,
          importedById: params.importedById,
          fileName: params.fileName,
          rowCount: parsed.rowCount,
          clientsUpserted: parsed.clients.length,
          invoicesUpserted: parsed.invoices.length,
          invoicesClosed: 0,
          totalOpenBalance,
          issues: parsed.issues.length > 0 ? parsed.issues : undefined,
        },
      });

      const clientIdByCpfCnpj = new Map<string, string>();
      for (const client of parsed.clients) {
        const row = await tx.client.upsert({
          where: { cpfCnpj: client.cpfCnpj },
          update: {
            name: client.name,
            phone: client.phone,
            creditSituation: client.creditSituation,
          },
          create: {
            cpfCnpj: client.cpfCnpj,
            name: client.name,
            phone: client.phone,
            creditSituation: client.creditSituation,
          },
        });
        clientIdByCpfCnpj.set(client.cpfCnpj, row.id);
      }

      for (const invoice of parsed.invoices) {
        const clientId = clientIdByCpfCnpj.get(invoice.clientCpfCnpj);
        if (!clientId) continue; // não deveria acontecer: todo título vem de um cliente já upsertado acima

        await tx.invoice.upsert({
          where: {
            clientId_titulo_parcela: { clientId, titulo: invoice.titulo, parcela: invoice.parcela },
          },
          update: {
            portador: invoice.portador,
            vendedor: invoice.vendedor,
            emissao: invoice.emissao,
            vencimento: invoice.vencimento,
            nossoNumero: invoice.nossoNumero,
            saldoRec: invoice.saldoRec,
            multa: invoice.multa,
            vlrMora: invoice.vlrMora,
            descAbat: invoice.descAbat,
            valorDespesas: invoice.valorDespesas,
            totRec: invoice.totRec,
            status: invoice.status,
            estagio: invoice.estagio,
            isOpen: true,
            lastSeenAt: importedAt,
            closedInferredAt: null,
          },
          create: {
            clientId,
            titulo: invoice.titulo,
            parcela: invoice.parcela,
            portador: invoice.portador,
            vendedor: invoice.vendedor,
            emissao: invoice.emissao,
            vencimento: invoice.vencimento,
            nossoNumero: invoice.nossoNumero,
            saldoRec: invoice.saldoRec,
            multa: invoice.multa,
            vlrMora: invoice.vlrMora,
            descAbat: invoice.descAbat,
            valorDespesas: invoice.valorDespesas,
            totRec: invoice.totRec,
            status: invoice.status,
            estagio: invoice.estagio,
            isOpen: true,
            firstSeenAt: importedAt,
            lastSeenAt: importedAt,
            importBatchId: batchDraft.id,
          },
        });
      }

      const closedResult = await tx.invoice.updateMany({
        where: { isOpen: true, lastSeenAt: { lt: importedAt } },
        data: { isOpen: false, closedInferredAt: importedAt },
      });

      return tx.importBatch.update({
        where: { id: batchDraft.id },
        data: { invoicesClosed: closedResult.count },
      });
    },
    { timeout: 60_000 }
  );

  return { batch, issues: parsed.issues };
}
