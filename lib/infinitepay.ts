import type { BookingItem } from "./booking-types";

// Base URLs oficiais do Checkout Integrado da InfinitePay
const INFINITEPAY_CHECKOUT_URL = "https://api.checkout.infinitepay.io/links";
const INFINITEPAY_CHECK_URL = "https://api.checkout.infinitepay.io/payment_check";

export interface CreateCheckoutResult {
  checkoutUrl: string;
  orderNsu: string;
  amountCents: number;
  isMock?: boolean;
}

export interface VerifyPaymentResult {
  paid: boolean;
  orderNsu?: string;
  transactionNsu?: string;
  paidAmount?: number;
  captureMethod?: string;
  installments?: number;
  raw?: unknown;
}

/**
 * Obtém a URL base do site atual para redirecionamento e webhooks
 */
function getSiteBaseUrl(preferredOrigin?: string): string {
  const envUrl = cleanEnvValue(process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL);
  if (envUrl) {
    return envUrl.replace(/\/$/, "");
  }
  const cleanOrigin = cleanEnvValue(preferredOrigin);
  if (cleanOrigin) {
    return cleanOrigin.replace(/\/$/, "");
  }
  if (process.env.NODE_ENV === "production") {
    return "https://entreasilhas.com.br";
  }
  return "http://localhost:3000";
}

/**
 * Formata telefone brasileiro para o padrão internacional (+55...)
 */
function formatPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "+5571999999999";
  if (digits.startsWith("55")) {
    return `+${digits}`;
  }
  return `+55${digits}`;
}

function cleanEnvValue(val?: string): string {
  if (!val) return "";
  return val.trim().replace(/^["']|["']$/g, "").replace(/^\$/, "");
}

/**
 * Cria um link de checkout hospedado na InfinitePay para uma reserva
 */
export async function createInfinitePayCheckout(
  booking: BookingItem,
  options?: {
    chargeFull?: boolean;
    chargeAmount?: number;
    depositPercent?: number;
    baseUrl?: string;
  }
): Promise<CreateCheckoutResult | null> {
  const handle = cleanEnvValue(process.env.INFINITEPAY_HANDLE);
  const apiKey = cleanEnvValue(process.env.INFINITEPAY_API_KEY);
  const baseUrl = getSiteBaseUrl(options?.baseUrl);

  const total = booking.financial.totalAmount || 1800;
  const depositPct = options?.depositPercent ?? 50;
  const targetAmount =
    typeof options?.chargeAmount === "number" && options.chargeAmount > 0
      ? options.chargeAmount
      : options?.chargeFull
      ? total
      : Math.round(total * (depositPct / 100));
  const amountInCents = Math.max(100, Math.round(targetAmount * 100)); // Mínimo de 100 centavos (R$ 1,00)

  const orderNsu = booking.code || `EAI-${Date.now()}`;
  const isSinal = !options?.chargeFull && targetAmount < total;
  const itemDescription = isSinal
    ? `Sinal (${depositPct}%) Reserva Náutica - ${booking.tourTitle.slice(0, 42)}`
    : `Reserva Náutica Integral - ${booking.tourTitle.slice(0, 45)}`;

  // Não simula checkout automaticamente: se INFINITEPAY_HANDLE não estiver configurado no ambiente,
  // registra erro claro e retorna null para evitar redirecionamentos indevidos para localhost.
  if (!handle) {
    console.error(
      "[InfinitePay] Variável INFINITEPAY_HANDLE não configurada neste ambiente. Configure INFINITEPAY_HANDLE e INFINITEPAY_API_KEY nas variáveis de ambiente do servidor."
    );
    return null;
  }

  const payload = {
    handle,
    items: [
      {
        description: itemDescription,
        quantity: 1,
        price: amountInCents
      }
    ],
    order_nsu: orderNsu,
    redirect_url: `${baseUrl}/agendamento?status=sucesso&code=${orderNsu}`,
    webhook_url: `${baseUrl}/api/webhooks/infinitepay`,
    customer: {
      name: booking.client.name,
      email: booking.client.email || undefined,
      phone_number: formatPhoneNumber(booking.client.phone)
    },
    options: {
      require_delivery_address: false
    }
  };

  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };

  if (apiKey) {
    headers["X-Api-Key"] = apiKey;
  }

  try {
    const res = await fetch(INFINITEPAY_CHECKOUT_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errBody = await res.text();
      console.error(`[InfinitePay] Erro HTTP ${res.status} ao criar checkout:`, errBody);
      return null;
    }

    const data = await res.json();
    const checkoutUrl = data.checkout_url || data.url || data.link;

    if (!checkoutUrl) {
      console.error("[InfinitePay] Resposta da API não incluiu checkout_url:", data);
      return null;
    }

    return {
      checkoutUrl,
      orderNsu,
      amountCents: amountInCents
    };
  } catch (error) {
    console.error("[InfinitePay] Falha na comunicação com a API InfinitePay:", error);
    return null;
  }
}

/**
 * Consulta oficial via /payment_check para confirmar se uma transação foi paga de fato
 * Conforme recomendação da InfinitePay para prevenção de fraudes em webhooks e redirects.
 */
export async function verifyInfinitePayPayment(params: {
  handle?: string;
  orderNsu: string;
  transactionNsu: string;
  slug: string;
}): Promise<VerifyPaymentResult> {
  const handle = cleanEnvValue(params.handle || process.env.INFINITEPAY_HANDLE);
  const apiKey = cleanEnvValue(process.env.INFINITEPAY_API_KEY);

  // Sem handle configurado, nunca aprova pagamento automaticamente
  if (!handle) {
    console.error(
      "[InfinitePay] Variável INFINITEPAY_HANDLE não configurada. Não é possível verificar o pagamento."
    );
    return {
      paid: false,
      orderNsu: params.orderNsu
    };
  }

  const payload = {
    handle,
    order_nsu: params.orderNsu,
    transaction_nsu: params.transactionNsu,
    slug: params.slug
  };

  const headers: Record<string, string> = {
    "Content-Type": "application/json"
  };

  if (apiKey) {
    headers["X-Api-Key"] = apiKey;
  }

  try {
    const res = await fetch(INFINITEPAY_CHECK_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errBody = await res.text();
      console.error(`[InfinitePay] Erro HTTP ${res.status} ao consultar payment_check:`, errBody);
      return { paid: false };
    }

    const data = await res.json();
    return {
      paid: Boolean(data.paid),
      orderNsu: params.orderNsu,
      transactionNsu: params.transactionNsu,
      paidAmount: data.paid_amount ? Math.round(Number(data.paid_amount) / 100) : undefined,
      captureMethod: data.capture_method,
      installments: data.installments,
      raw: data
    };
  } catch (error) {
    console.error("[InfinitePay] Erro ao consultar payment_check:", error);
    return { paid: false };
  }
}
