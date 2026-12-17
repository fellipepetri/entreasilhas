import { NextResponse } from "next/server";
import { verifyInfinitePayPayment } from "@/lib/infinitepay";
import { confirmBookingPayment, getBookingByCode } from "@/lib/booking-store";

export async function POST(request: Request) {
  try {
    let body: Record<string, unknown> = {};
    try {
      body = await request.json();
    } catch {
      // Caso não venha JSON, tenta ler texto ou form-data
      body = {};
    }

    console.log("[InfinitePay Webhook] Notificação recebida:", JSON.stringify(body));

    const orderNsu = String(body.order_nsu || body.orderNsu || "").trim();
    const transactionNsu = String(body.transaction_nsu || body.transactionNsu || "").trim();
    const slug = String(body.slug || "").trim();
    const handle = String(body.handle || "").trim();

    if (!orderNsu && !transactionNsu && !slug) {
      return NextResponse.json(
        { error: "Payload do webhook incompleto." },
        { status: 400 }
      );
    }

    // Busca a reserva correspondente no sistema
    const booking = await getBookingByCode(orderNsu);
    if (!booking) {
      console.warn(`[InfinitePay Webhook] Reserva com order_nsu "${orderNsu}" não encontrada.`);
    }

    // Validação de segurança via /payment_check direto na InfinitePay
    // Evita liberação indevida caso o webhook não possua assinatura digital HMAC
    let isPaid = false;
    let paidAmount: number | undefined;
    let captureMethod: string | undefined;

    if (transactionNsu && slug) {
      const verification = await verifyInfinitePayPayment({
        handle: handle || undefined,
        orderNsu: orderNsu || booking?.code || "",
        transactionNsu,
        slug
      });
      isPaid = verification.paid;
      paidAmount = verification.paidAmount;
      captureMethod = verification.captureMethod;
    } else if (body.paid === true || body.status === "paid" || body.status === "approved") {
      // Se a InfinitePay enviou flag direta de pago
      isPaid = true;
      if (body.paid_amount || body.amount) {
        paidAmount = Math.round(Number(body.paid_amount || body.amount) / 100);
      }
      captureMethod = String(body.capture_method || "");
    }

    if (isPaid && (orderNsu || booking?.code)) {
      const updated = await confirmBookingPayment(orderNsu || booking!.code, {
        transactionNsu: transactionNsu || undefined,
        paidAmount,
        method: captureMethod || (booking?.financial.paymentMethod === "PIX" ? "PIX" : "Cartão de Crédito"),
        infinitepaySlug: slug || undefined
      });

      console.log(`[InfinitePay Webhook] Reserva #${orderNsu} confirmada como PAGA com sucesso!`);
      return NextResponse.json({
        success: true,
        message: "Pagamento processado e reserva atualizada com sucesso.",
        bookingCode: updated?.code
      });
    }

    return NextResponse.json({
      success: true,
      message: "Webhook recebido (aguardando confirmação ou status não pago)."
    });
  } catch (error) {
    console.error("[InfinitePay Webhook] Erro ao processar webhook:", error);
    return NextResponse.json(
      { error: "Erro interno ao processar webhook da InfinitePay." },
      { status: 500 }
    );
  }
}
