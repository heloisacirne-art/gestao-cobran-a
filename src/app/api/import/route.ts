import { NextResponse } from "next/server";
import { importMovereWorkbook } from "@/lib/movere/import";
import { prisma } from "@/lib/prisma";
import { SYSTEM_PROFILE_ID } from "@/lib/system-profile";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
  }

  const allowedExtensions = [".xlsx", ".xls"];
  if (!allowedExtensions.some((ext) => file.name.toLowerCase().endsWith(ext))) {
    return NextResponse.json({ error: "Envie um arquivo .xlsx ou .xls exportado do Movere." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const { batch, issues } = await importMovereWorkbook(prisma, {
      buffer,
      fileName: file.name,
      // TODO: trocar pelo profile da sessão autenticada quando o login existir.
      importedById: SYSTEM_PROFILE_ID,
    });

    return NextResponse.json({
      batch: {
        id: batch.id,
        importedAt: batch.importedAt,
        fileName: batch.fileName,
        rowCount: batch.rowCount,
        clientsUpserted: batch.clientsUpserted,
        invoicesUpserted: batch.invoicesUpserted,
        invoicesClosed: batch.invoicesClosed,
        totalOpenBalance: batch.totalOpenBalance,
      },
      issues,
    });
  } catch (err) {
    console.error("Falha ao importar relatório Movere:", err);
    return NextResponse.json(
      { error: "Falha ao processar o arquivo. Verifique se é o relatório correto do Movere." },
      { status: 422 }
    );
  }
}
