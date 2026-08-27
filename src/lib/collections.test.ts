import { describe, expect, it } from "vitest";
import { getInvoicePromiseStatus, type PromiseContact } from "./collections";

// Datas construídas via Date.UTC — mesma convenção de getInvoicePromiseStatus/
// daysOverdue, que leem os componentes UTC (ver comentário em aging.ts).
const today = new Date(Date.UTC(2026, 7, 27)); // 27/08/2026

function contact(overrides: Partial<PromiseContact>): PromiseContact {
  return {
    contactDate: today,
    outcome: "OTHER",
    promisedPaymentDate: null,
    promisedAmount: null,
    ...overrides,
  };
}

describe("getInvoicePromiseStatus", () => {
  it("retorna 'none' para título fechado, mesmo com promessa registrada", () => {
    const contacts = [
      contact({ outcome: "PROMISED_PAYMENT", promisedPaymentDate: new Date(Date.UTC(2026, 7, 20)) }),
    ];
    expect(getInvoicePromiseStatus(contacts, false, today)).toEqual({ state: "none" });
  });

  it("retorna 'none' quando não há nenhum contato com promessa", () => {
    const contacts = [contact({ outcome: "NO_ANSWER" })];
    expect(getInvoicePromiseStatus(contacts, true, today)).toEqual({ state: "none" });
  });

  it("retorna 'waiting' quando a data prometida ainda não chegou", () => {
    const promisedPaymentDate = new Date(Date.UTC(2026, 8, 5)); // 05/09/2026
    const contacts = [contact({ outcome: "PROMISED_PAYMENT", promisedPaymentDate, promisedAmount: 500 })];
    const status = getInvoicePromiseStatus(contacts, true, today);
    expect(status).toEqual({ state: "waiting", promisedPaymentDate, promisedAmount: 500, daysUntil: 9 });
  });

  it("retorna 'broken' quando a data prometida já passou e o título segue aberto", () => {
    const promisedPaymentDate = new Date(Date.UTC(2026, 7, 20)); // 20/08/2026
    const contacts = [contact({ outcome: "PROMISED_PAYMENT", promisedPaymentDate, promisedAmount: 300 })];
    const status = getInvoicePromiseStatus(contacts, true, today);
    expect(status).toEqual({ state: "broken", promisedPaymentDate, promisedAmount: 300, daysOverdue: 7 });
  });

  it("considera apenas a promessa mais recente, ignorando promessas quebradas anteriores", () => {
    const olderBroken = contact({
      contactDate: new Date(Date.UTC(2026, 7, 1)),
      outcome: "PROMISED_PAYMENT",
      promisedPaymentDate: new Date(Date.UTC(2026, 7, 5)),
    });
    const newerWaiting = contact({
      contactDate: new Date(Date.UTC(2026, 7, 22)),
      outcome: "PROMISED_PAYMENT",
      promisedPaymentDate: new Date(Date.UTC(2026, 8, 10)),
      promisedAmount: 200,
    });
    const status = getInvoicePromiseStatus([olderBroken, newerWaiting], true, today);
    expect(status.state).toBe("waiting");
    if (status.state === "waiting") {
      expect(status.promisedPaymentDate).toEqual(newerWaiting.promisedPaymentDate);
    }
  });

  it("ignora contatos sem outcome PROMISED_PAYMENT ao procurar a última promessa", () => {
    const contacts = [
      contact({ contactDate: new Date(Date.UTC(2026, 7, 26)), outcome: "SENT_TO_NOTARY" }),
      contact({
        contactDate: new Date(Date.UTC(2026, 7, 1)),
        outcome: "PROMISED_PAYMENT",
        promisedPaymentDate: new Date(Date.UTC(2026, 7, 10)),
      }),
    ];
    const status = getInvoicePromiseStatus(contacts, true, today);
    expect(status.state).toBe("broken");
  });
});
