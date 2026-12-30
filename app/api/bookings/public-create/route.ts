import { NextResponse } from "next/server";
import { createBooking, updateBooking } from "@/lib/booking-store";
import { sendTransactionalEmail } from "@/lib/admin-security";
import { createInfinitePayCheckout } from "@/lib/infinitepay";
import { getSiteContent } from "@/lib/content-store";
import { calculateTourPrice } from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.nome || !body.telefone || !body.data || !body.roteiroNome) {
      return NextResponse.json(
        { error: "Dados obrigatórios não preenchidos." },
        { status: 400 }
      );
    }

    // Calcula o valor autoritativo no servidor usando as tarifas configuradas no painel admin
    const siteContent = await getSiteContent();
    const isOnlinePaymentEnabled = siteContent.pricing?.onlinePaymentEnabled === true;
    const requestedPaymentMethod = isOnlinePaymentEnabled ? body.paymentMethod : "whatsapp";
    const adults = Math.max(1, Number(body.adults) || 2);
    const children = Math.max(0, Number(body.children) || 0);
    const includeSunset = Boolean(body.includeSunset);
    const routeId = String(body.roteiroId || body.roteiroSlug || "roteiro-1");

    const priceBreakdown = calculateTourPrice(siteContent.pricing, {
      date: body.data,
      adults,
      children,
      includeSunset,
      routeId
    });

    const totalAmount = priceBreakdown.totalAmount;
    const depositAmount = body.chargeFull
      ? priceBreakdown.totalAmount
      : priceBreakdown.depositAmount;
    // O pagamento online inicia como pendente até que o gateway confirme
    const paymentStatus = "pendente";
    const bookingCode = body.code || `EAI-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const seasonNote = priceBreakdown.matchedSeason
      ? `Temporada: ${priceBreakdown.matchedSeason.name} (${priceBreakdown.seasonAdjustment >= 0 ? "+" : ""}R$ ${priceBreakdown.seasonAdjustment}).`
      : "Temporada: Valor padrão.";

    const newBooking = await createBooking({
      code: bookingCode,
      date: body.data,
      time: body.horario || (includeSunset ? "09:00h às 17:30h (Com Pôr do Sol)" : "09:00h às 16:00h"),
      tourTitle: body.roteiroNome,
      tourSlug: body.roteiroSlug || routeId,
      boatName: body.boatName || "Lancha Coral 33ft — 'Mar Azul'",
      boardingLocation: body.boardingLocation || "Bahia Marina — Salvador/BA",
      client: {
        name: body.nome.trim(),
        email: body.email?.trim() || "",
        phone: body.telefone.trim(),
        cpf: body.cpf?.trim() || ""
      },
      guests: {
        adults,
        children,
        totalGuests: adults + children
      },
      lunchPreference: body.lunchPreference || "Almoço em Restaurante na Ilha",
      includeSunset,
      financial: {
        totalAmount,
        paidAmount: 0,
        remainingAmount: totalAmount,
        paymentMethod:
          requestedPaymentMethod === "pix"
            ? "PIX"
            : requestedPaymentMethod === "cartao"
            ? "Cartão de Crédito"
            : "WhatsApp",
        paymentStatus,
        paidAt: null,
        orderNsu: bookingCode
      },
      bookingStatus: "confirmado",
      notes: isOnlinePaymentEnabled
        ? `Agendamento online. Base: R$ ${priceBreakdown.basePrice}. ${seasonNote} Roteiro: ${priceBreakdown.routeAdjustment >= 0 ? "+" : ""}R$ ${priceBreakdown.routeAdjustment}. Sinal: R$ ${depositAmount} (${priceBreakdown.depositPercent}%).`
        : "Agendamento online via Reserva Assistida no WhatsApp (pagamento online desativado).",
      clientNotes: body.observacoes || ""
    });

    let checkoutUrl: string | null = null;
    let paymentError: string | null = null;

    // Extrai a origem real da requisição para usar como fallback de redirect/webhook
    const forwardedHost = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const forwardedProto = request.headers.get("x-forwarded-proto") || (forwardedHost?.includes("localhost") ? "http" : "https");
    const requestOrigin = forwardedHost
      ? `${forwardedProto}://${forwardedHost}`
      : new URL(request.url).origin;

    // Se o pagamento online estiver ativado e a forma escolhida for PIX ou Cartão, gera o checkout InfinitePay
    if (isOnlinePaymentEnabled && (requestedPaymentMethod === "pix" || requestedPaymentMethod === "cartao")) {
      const checkoutResult = await createInfinitePayCheckout(newBooking, {
        chargeFull: Boolean(body.chargeFull),
        chargeAmount: depositAmount,
        depositPercent: priceBreakdown.depositPercent,
        baseUrl: requestOrigin
      });

      if (checkoutResult?.checkoutUrl) {
        checkoutUrl = checkoutResult.checkoutUrl;
        await updateBooking(newBooking.id, {
          financial: {
            ...newBooking.financial,
            checkoutUrl,
            orderNsu: checkoutResult.orderNsu
          }
        });
      } else {
        paymentError =
          "Não foi possível gerar o link de pagamento online no momento. Sua solicitação foi registrada e você pode finalizar pelo WhatsApp.";
      }
    }

    // Envia email de notificação de nova reserva para entreasilhasturismo@gmail.com
    sendTransactionalEmail({
      to: "entreasilhasturismo@gmail.com",
      replyTo: newBooking.client.email || undefined,
      subject: `Nova Solicitação de Reserva: ${newBooking.client.name} — ${newBooking.tourTitle}`,
      text: `Nova solicitação de reserva no site:\nCódigo: ${newBooking.code}\nCliente: ${newBooking.client.name}\nWhatsApp: ${newBooking.client.phone}\nData: ${newBooking.date} (${newBooking.time})\nRoteiro: ${newBooking.tourTitle}\nPassageiros: ${newBooking.guests.totalGuests}\nValor Total: R$ ${newBooking.financial.totalAmount}\nStatus: ${newBooking.financial.paymentStatus}\nLink Checkout: ${checkoutUrl || "N/A (WhatsApp)"}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff;">
          <div style="border-bottom: 2px solid #0284c7; padding-bottom: 12px; margin-bottom: 16px;">
            <h2 style="color: #0b2244; margin: 0; font-size: 18px;">Nova Solicitação de Reserva</h2>
            <p style="color: #64748b; font-size: 12px; margin: 4px 0 0 0;">Um cliente iniciou um agendamento online na Entre as Ilhas.</p>
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr><td style="padding: 6px 0; color: #64748b; width: 140px;"><strong>Código da Reserva:</strong></td><td style="padding: 6px 0; color: #0284c7; font-weight: bold;">${newBooking.code}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Cliente:</strong></td><td style="padding: 6px 0; color: #0f172a; font-weight: 600;">${newBooking.client.name}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>WhatsApp:</strong></td><td style="padding: 6px 0; color: #16a34a; font-weight: bold;"><a href="https://wa.me/${newBooking.client.phone.replace(/\D/g, "")}" style="color: #16a34a; text-decoration: none;">${newBooking.client.phone} ↗</a></td></tr>
            ${newBooking.client.email ? `<tr><td style="padding: 6px 0; color: #64748b;"><strong>E-mail:</strong></td><td style="padding: 6px 0; color: #0f172a;"><a href="mailto:${newBooking.client.email}" style="color: #0284c7; text-decoration: none;">${newBooking.client.email}</a></td></tr>` : ""}
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Data do Passeio:</strong></td><td style="padding: 6px 0; color: #0f172a; font-weight: bold;">${newBooking.date} (${newBooking.time})</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Roteiro Escolhido:</strong></td><td style="padding: 6px 0; color: #0f172a;">${newBooking.tourTitle}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Passageiros:</strong></td><td style="padding: 6px 0; color: #0f172a;">${newBooking.guests.adults} adultos + ${newBooking.guests.children} crianças (${newBooking.guests.totalGuests} total)</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Valor Total:</strong></td><td style="padding: 6px 0; color: #16a34a; font-weight: bold;">R$ ${newBooking.financial.totalAmount.toLocaleString("pt-BR")}</td></tr>
            <tr><td style="padding: 6px 0; color: #64748b;"><strong>Forma Escolhida:</strong></td><td style="padding: 6px 0; color: #0f172a;">${newBooking.financial.paymentMethod}</td></tr>
            ${checkoutUrl ? `<tr><td style="padding: 6px 0; color: #64748b;"><strong>Link Gateway:</strong></td><td style="padding: 6px 0;"><a href="${checkoutUrl}" style="color: #0284c7; text-decoration: underline; font-size: 12px;" target="_blank" rel="noopener noreferrer">Abrir Checkout InfinitePay ↗</a></td></tr>` : ""}
          </table>
          ${newBooking.clientNotes ? `<div style="margin-top: 16px; padding: 12px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #0284c7;"><strong style="font-size: 13px;">Observações do Cliente:</strong><p style="margin: 4px 0 0 0; font-size: 13px; color: #334155;">${newBooking.clientNotes}</p></div>` : ""}
          <p style="margin-top: 24px; font-size: 11px; color: #94a3b8; text-align: center;">Entre as Ilhas • Gestão Náutica & Reservas</p>
        </div>
      `
    }).catch((err) => console.error("Erro no envio do email de reserva:", err));

    return NextResponse.json({
      success: true,
      booking: newBooking,
      checkoutUrl,
      paymentError
    });
  } catch (error) {
    console.error("Erro ao criar reserva:", error);
    return NextResponse.json(
      { error: "Erro ao processar reserva pública." },
      { status: 500 }
    );
  }
}
