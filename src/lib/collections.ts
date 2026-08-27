import type { ContactOutcome, ContactType } from "@prisma/client";
import { daysOverdue, startOfToday } from "./aging";

export const CONTACT_TYPE_LABELS: Record<ContactType, string> = {
  PHONE: "Telefone",
  WHATSAPP: "WhatsApp",
  EMAIL: "E-mail",
  IN_PERSON: "Presencial",
  SMS: "SMS",
  OTHER: "Outro",
};

export const CONTACT_OUTCOME_LABELS: Record<ContactOutcome, string> = {
  NO_ANSWER: "Não atendeu",
  PROMISED_PAYMENT: "Prometeu pagamento",
  REFUSED: "Recusou pagamento",
  DISPUTED: "Contestou o débito",
  ALREADY_PAID: "Alega já ter pago",
  WRONG_NUMBER: "Número errado",
  SENT_TO_NOTARY: "Enviado ao cartório",
  OTHER: "Outro",
};

export interface PromiseContact {
  contactDate: Date;
  outcome: ContactOutcome;
  promisedPaymentDate: Date | null;
  promisedAmount: number | null;
}

export type PromiseStatus =
  | { state: "none" }
  | { state: "waiting"; promisedPaymentDate: Date; promisedAmount: number | null; daysUntil: number }
  | { state: "broken"; promisedPaymentDate: Date; promisedAmount: number | null; daysOverdue: number };

/**
 * Estado da última promessa de pagamento feita para um título: "waiting" se a
 * data prometida ainda não chegou, "broken" se passou e o título continua em
 * aberto (precisa de um novo contato). Um contato mais recente sempre
 * substitui a promessa anterior — não é preciso verificar follow-ups à parte.
 */
export function getInvoicePromiseStatus(
  contacts: PromiseContact[],
  isOpen: boolean,
  today: Date = startOfToday()
): PromiseStatus {
  if (!isOpen) return { state: "none" };

  const lastPromise = contacts
    .filter((c): c is PromiseContact & { promisedPaymentDate: Date } => c.outcome === "PROMISED_PAYMENT" && c.promisedPaymentDate !== null)
    .sort((a, b) => b.contactDate.getTime() - a.contactDate.getTime())[0];

  if (!lastPromise) return { state: "none" };

  const overdue = daysOverdue(lastPromise.promisedPaymentDate, today);
  if (overdue <= 0) {
    return {
      state: "waiting",
      promisedPaymentDate: lastPromise.promisedPaymentDate,
      promisedAmount: lastPromise.promisedAmount,
      daysUntil: -overdue,
    };
  }

  return {
    state: "broken",
    promisedPaymentDate: lastPromise.promisedPaymentDate,
    promisedAmount: lastPromise.promisedAmount,
    daysOverdue: overdue,
  };
}
