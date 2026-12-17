import { NextResponse } from "next/server";
import { getBookingByCode, confirmBookingPayment } from "@/lib/booking-store";
import { verifyInfinitePayPayment } from "@/lib/infinitepay";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code") || searchParams.get("order_nsu");
    const transactionNsu = searchParams.get("transaction_nsu");
    const slug = searchParams.get("slug");
    const simulated = searchParams.get("simulated") === "true";

    if (!code) {
      return NextResponse.json(
        { error: "Código da reserva não informado." },
        { status: 400 }
      );
    }

    let booking = await getBookingByCode(code);
    if (!booking) {
      return NextResponse.json(
        { error: "Reserva não encontrada." },
        { status: 404 }
      );
    }

    // Se já estiver pago, retorna imediatamente
    if (
      booking.financial.paymentStatus === "pago_total" ||
      booking.financial.paymentStatus === "pago_parcial"
    ) {
      return NextResponse.json({
        success: true,
        paid: true,
        booking
      });
    }

    // Caso de simulação em desenvolvimento
    if (simulated && process.env.NODE_ENV !== "production") {
      const updated = await confirmBookingPayment(code, {
        transactionNsu: "simulacao_dev_nsu",
        paidAmount: Math.round(booking.financial.totalAmount / 2),
        method: booking.financial.paymentMethod
      });
      return NextResponse.json({
        success: true,
        paid: true,
        booking: updated
      });
    }

    // Se vier com transaction_nsu e slug, checa direto na InfinitePay
    if (transactionNsu && slug) {
      const check = await verifyInfinitePayPayment({
        orderNsu: code,
        transactionNsu,
        slug
      });

      if (check.paid) {
        const updated = await confirmBookingPayment(code, {
          transactionNsu,
          paidAmount: check.paidAmount,
          method: check.captureMethod,
          infinitepaySlug: slug
        });

        return NextResponse.json({
          success: true,
          paid: true,
          booking: updated
        });
      }
    }

    return NextResponse.json({
      success: true,
      paid: false,
      booking
    });
  } catch (error) {
    console.error("Erro ao verificar status do pagamento:", error);
    return NextResponse.json(
      { error: "Erro interno ao consultar pagamento." },
      { status: 500 }
    );
  }
}
