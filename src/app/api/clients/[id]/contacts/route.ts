import { ContactOutcome, ContactType } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { SYSTEM_PROFILE_ID } from "@/lib/system-profile";

const bodySchema = z.object({
  contactDate: z.string().min(1),
  contactType: z.enum(ContactType),
  outcome: z.enum(ContactOutcome),
  invoiceId: z.string().uuid().nullable().optional(),
  promisedPaymentDate: z.string().nullable().optional(),
  promisedAmount: z.number().positive().nullable().optional(),
  notes: z.string().nullable().optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: clientId } = await params;

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }
  const data = parsed.data;

  const client = await prisma.client.findUnique({ where: { id: clientId } });
  if (!client) {
    return NextResponse.json({ error: "Cliente não encontrado." }, { status: 404 });
  }

  if (data.invoiceId) {
    const invoice = await prisma.invoice.findFirst({ where: { id: data.invoiceId, clientId } });
    if (!invoice) {
      return NextResponse.json({ error: "Título não encontrado para este cliente." }, { status: 400 });
    }
  }

  const contact = await prisma.collectionContact.create({
    data: {
      clientId,
      invoiceId: data.invoiceId || null,
      contactDate: new Date(data.contactDate),
      contactType: data.contactType,
      outcome: data.outcome,
      promisedPaymentDate: data.promisedPaymentDate ? new Date(data.promisedPaymentDate) : null,
      promisedAmount: data.promisedAmount ?? null,
      notes: data.notes || null,
      createdById: SYSTEM_PROFILE_ID,
    },
  });

  return NextResponse.json({ contact });
}
