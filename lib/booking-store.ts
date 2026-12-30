import fs from "fs/promises";
import path from "path";
import { DEFAULT_BOOKINGS_DATA } from "@/data/default-bookings";
import { sendTransactionalEmail } from "./admin-security";
import type { BookingItem, BookingStoreData } from "./booking-types";

const BOOKINGS_FILE_PATH = path.join(process.cwd(), "data", "bookings.json");

let memoryCache: BookingStoreData | null = null;

export async function getBookingsData(): Promise<BookingStoreData> {
  if (memoryCache) {
    return memoryCache;
  }

  try {
    const raw = await fs.readFile(BOOKINGS_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as BookingStoreData;
    if (parsed && Array.isArray(parsed.bookings)) {
      memoryCache = parsed;
      return memoryCache;
    }
  } catch {
    // Arquivo não existe ou erro de leitura: cria com o padrão
  }

  memoryCache = DEFAULT_BOOKINGS_DATA;
  await saveBookingsData(DEFAULT_BOOKINGS_DATA);
  return memoryCache;
}

export async function saveBookingsData(data: BookingStoreData): Promise<BookingStoreData> {
  const payload: BookingStoreData = {
    ...data,
    updatedAt: new Date().toISOString()
  };

  try {
    const dir = path.dirname(BOOKINGS_FILE_PATH);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(BOOKINGS_FILE_PATH, JSON.stringify(payload, null, 2), "utf-8");
  } catch (err) {
    console.error("Erro ao salvar bookings.json no disco:", err);
  }

  memoryCache = payload;
  return payload;
}

export async function updateBooking(
  id: string,
  partial: Partial<BookingItem>
): Promise<BookingItem | null> {
  const current = await getBookingsData();
  const index = current.bookings.findIndex((b) => b.id === id);

  if (index === -1) {
    return null;
  }

  const existing = current.bookings[index];
  const updated: BookingItem = {
    ...existing,
    ...partial,
    client: {
      ...existing.client,
      ...(partial.client || {})
    },
    guests: {
      ...existing.guests,
      ...(partial.guests || {})
    },
    financial: {
      ...existing.financial,
      ...(partial.financial || {})
    }
  };

  // Recalcula remainingAmount se paidAmount ou totalAmount mudou
  if (partial.financial?.totalAmount !== undefined || partial.financial?.paidAmount !== undefined) {
    const total = updated.financial.totalAmount;
    const paid = updated.financial.paidAmount;
    updated.financial.remainingAmount = Math.max(0, total - paid);

    if (paid >= total && total > 0) {
      updated.financial.paymentStatus = "pago_total";
      if (!updated.financial.paidAt) {
        updated.financial.paidAt = new Date().toISOString();
      }
    } else if (paid > 0) {
      updated.financial.paymentStatus = "pago_parcial";
    } else {
      updated.financial.paymentStatus = "pendente";
    }
  }

  current.bookings[index] = updated;
  await saveBookingsData(current);
  return updated;
}

export async function createBooking(
  item: Omit<BookingItem, "id" | "createdAt">
): Promise<BookingItem> {
  const current = await getBookingsData();
  const id = `res_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const createdAt = new Date().toISOString();

  const total = item.financial.totalAmount;
  const paid = item.financial.paidAmount;
  const remaining = Math.max(0, total - paid);

  const newBooking: BookingItem = {
    ...item,
    id,
    createdAt,
    financial: {
      ...item.financial,
      remainingAmount: remaining
    }
  };

  current.bookings.unshift(newBooking);
  await saveBookingsData(current);
  return newBooking;
}

export async function deleteBooking(id: string): Promise<boolean> {
  const current = await getBookingsData();
  const initialLen = current.bookings.length;
  current.bookings = current.bookings.filter((b) => b.id !== id);

  if (current.bookings.length !== initialLen) {
    await saveBookingsData(current);
    return true;
  }
  return false;
}

export async function clearRealizedBookings(): Promise<number> {
  const current = await getBookingsData();
  const todayStr = new Date().toISOString().split("T")[0];
  const initialLen = current.bookings.length;

  current.bookings = current.bookings.filter(
    (b) => !(b.bookingStatus === "realizado" || (b.bookingStatus === "confirmado" && b.date < todayStr))
  );

  const removedCount = initialLen - current.bookings.length;
  if (removedCount > 0) {
    await saveBookingsData(current);
  }
  return removedCount;
}

export async function toggleDateBlock(date: string, reason?: string): Promise<boolean> {
  const current = await getBookingsData();
  const existingIndex = current.blockedDates.findIndex((b) => b.date === date);

  if (existingIndex >= 0) {
    // Desbloqueia
    current.blockedDates.splice(existingIndex, 1);
    await saveBookingsData(current);
    return false; // agora está desbloqueada
  } else {
    // Bloqueia
    current.blockedDates.push({
      date,
      reason: reason || "Data bloqueada para afretamento",
      createdAt: new Date().toISOString()
    });
    await saveBookingsData(current);
    return true; // agora está bloqueada
  }
}

export async function getBookingByCode(code: string): Promise<BookingItem | null> {
  const current = await getBookingsData();
  const cleanCode = code.trim().toUpperCase();
  const found = current.bookings.find(
    (b) =>
      b.code.toUpperCase() === cleanCode ||
      b.financial.orderNsu?.toUpperCase() === cleanCode ||
      b.id === code
  );
  return found || null;
}

export async function confirmBookingPayment(
  codeOrNsu: string,
  details: {
    transactionNsu?: string;
    paidAmount?: number;
    method?: "PIX" | "Cartão de Crédito" | string;
    infinitepaySlug?: string;
  }
): Promise<BookingItem | null> {
  const current = await getBookingsData();
  const cleanKey = codeOrNsu.trim().toUpperCase();
  const index = current.bookings.findIndex(
    (b) =>
      b.code.toUpperCase() === cleanKey ||
      b.financial.orderNsu?.toUpperCase() === cleanKey ||
      b.id === codeOrNsu
  );

  if (index === -1) {
    return null;
  }

  const existing = current.bookings[index];
  const total = existing.financial.totalAmount;
  // Se não forneceu paidAmount, assume 50% como padrão de sinal náutico ou o total
  const newlyPaid = details.paidAmount ?? Math.round(total / 2);
  const paid = Math.max(existing.financial.paidAmount, newlyPaid);
  const remaining = Math.max(0, total - paid);
  const paymentStatus = paid >= total && total > 0 ? "pago_total" : "pago_parcial";

  let paymentMethod = existing.financial.paymentMethod;
  if (details.method) {
    if (details.method.toLowerCase().includes("pix")) {
      paymentMethod = "PIX";
    } else if (details.method.toLowerCase().includes("card") || details.method.toLowerCase().includes("cart")) {
      paymentMethod = "Cartão de Crédito";
    }
  }

  const updated: BookingItem = {
    ...existing,
    financial: {
      ...existing.financial,
      paidAmount: paid,
      remainingAmount: remaining,
      paymentStatus,
      paymentMethod,
      paidAt: existing.financial.paidAt || new Date().toISOString(),
      transactionNsu: details.transactionNsu || existing.financial.transactionNsu || null,
      infinitepaySlug: details.infinitepaySlug || existing.financial.infinitepaySlug || null
    }
  };

  current.bookings[index] = updated;
  await saveBookingsData(current);

  // Notifica por email a equipe do Entre as Ilhas e o cliente
  try {
    const isTotal = paymentStatus === "pago_total";
    const statusLabel = isTotal ? "Pagamento Total Confirmado (100%)" : "Sinal de Reserva Confirmado (50%)";

    // 1. Notificação para a administração
    await sendTransactionalEmail({
      to: "entreasilhasturismo@gmail.com",
      replyTo: updated.client.email || undefined,
      subject: `✅ Pagamento Confirmado via InfinitePay: Reserva ${updated.code} (${updated.client.name})`,
      text: `Pagamento aprovado via InfinitePay!\nReserva: ${updated.code}\nCliente: ${updated.client.name}\nWhatsApp: ${updated.client.phone}\nRoteiro: ${updated.tourTitle}\nData: ${updated.date}\nValor Pago: R$ ${paid.toLocaleString("pt-BR")}\nSaldo Restante: R$ ${remaining.toLocaleString("pt-BR")}\nStatus: ${statusLabel}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #10b981; border-radius: 12px; background: #ffffff;">
          <div style="border-bottom: 2px solid #10b981; padding-bottom: 12px; margin-bottom: 16px;">
            <h2 style="color: #065f46; margin: 0; font-size: 18px;">✅ Pagamento Confirmado via InfinitePay!</h2>
            <p style="color: #64748b; font-size: 12px; margin: 4px 0 0 0;">O gateway confirmou o pagamento com sucesso.</p>
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Reserva:</strong></td><td style="padding: 6px 0; color: #0284c7; font-weight: bold;">#${updated.code}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Cliente:</strong></td><td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${updated.client.name}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>WhatsApp:</strong></td><td style="padding: 6px 0; color: #16a34a; font-weight: bold;">${updated.client.phone}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Data do Passeio:</strong></td><td style="padding: 6px 0; color: #0f172a;">${updated.date} (${updated.time})</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Roteiro:</strong></td><td style="padding: 6px 0; color: #0f172a;">${updated.tourTitle}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Valor Pago:</strong></td><td style="padding: 6px 0; color: #16a34a; font-weight: bold;">R$ ${paid.toLocaleString("pt-BR")}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Saldo Restante:</strong></td><td style="padding: 6px 0; color: #0f172a;">R$ ${remaining.toLocaleString("pt-BR")} (quitação no embarque)</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Status:</strong></td><td style="padding: 6px 0; color: #059669; font-weight: bold;">${statusLabel}</td></tr>
            ${details.transactionNsu ? `<tr><td style="padding: 6px 0; color: #64748b;"><strong>NSU Transação:</strong></td><td style="padding: 6px 0; color: #64748b; font-family: monospace;">${details.transactionNsu}</td></tr>` : ""}
          </table>
          <p style="margin-top: 24px; font-size: 11px; color: #94a3b8; text-align: center;">Entre as Ilhas • Gestão Náutica & Reservas</p>
        </div>
      `
    });

    // 2. Notificação e recibo para o cliente (se tiver email)
    if (updated.client.email) {
      await sendTransactionalEmail({
        to: updated.client.email,
        subject: `⛵ Confirmação de Reserva & Pagamento: Entre as Ilhas (#${updated.code})`,
        text: `Olá ${updated.client.name}!\nSeu pagamento de R$ ${paid.toLocaleString("pt-BR")} para o passeio "${updated.tourTitle}" no dia ${updated.date} foi confirmado com sucesso!\nSua reserva oficial é #${updated.code}.\nQualquer dúvida, fale conosco no WhatsApp.`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
            <div style="text-align: center; border-bottom: 2px solid #0284c7; padding-bottom: 16px; margin-bottom: 20px;">
              <h1 style="color: #0b2244; margin: 0; font-size: 22px;">⛵ Reserva Confirmada!</h1>
              <p style="color: #10b981; font-weight: bold; font-size: 14px; margin: 6px 0 0 0;">Seu pagamento foi aprovado com sucesso.</p>
            </div>
            <p style="color: #334155; font-size: 15px; line-height: 1.6;">
              Olá, <strong>${updated.client.name}</strong>! É um prazer confirmar sua navegação exclusiva pela Baía de Todos-os-Santos.
            </p>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0;">
              <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Código da Reserva:</strong> <span style="color: #0284c7; font-weight: bold;">#${updated.code}</span></p>
              <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Roteiro:</strong> ${updated.tourTitle}</p>
              <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Data:</strong> ${updated.date} (${updated.time})</p>
              <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Embarque:</strong> ${updated.boardingLocation}</p>
              <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Passageiros:</strong> ${updated.guests.totalGuests} (${updated.guests.adults} adultos${updated.guests.children > 0 ? `, ${updated.guests.children} crianças` : ""})</p>
              <p style="margin: 0; font-size: 14px;"><strong>Valor Pago:</strong> <span style="color: #16a34a; font-weight: bold;">R$ ${paid.toLocaleString("pt-BR")}</span> (${statusLabel})</p>
              ${remaining > 0 ? `<p style="margin: 8px 0 0 0; font-size: 13px; color: #64748b;">Saldo restante de R$ ${remaining.toLocaleString("pt-BR")} a ser quitado no cais antes do embarque.</p>` : ""}
            </div>
            <p style="color: #64748b; font-size: 13px; line-height: 1.5;">
              Nossa equipe entrará em contato para alinhar os detalhes da sua tripulação, gelo, cooler e paradas de banho.
            </p>
            <div style="text-align: center; margin-top: 24px;">
              <a href="https://wa.me/5571999999999" style="background: #10b981; color: white; padding: 12px 24px; border-radius: 9999px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block;">Falar com o Consultor Náutico</a>
            </div>
          </div>
        `
      }).catch((e) => console.error("Erro ao enviar email para cliente:", e));
    }
  } catch (err) {
    console.error("Erro ao enviar emails de confirmação de pagamento:", err);
  }

  return updated;
}
