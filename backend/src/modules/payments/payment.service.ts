import { addMinutes } from "date-fns";
import { paymentRepository } from "./payment.repository";
import { stripe } from "../../shared/providers/stripe";
import { env } from "../../config/env";
import { CreateCheckoutSessionInput } from "./payment.schema";
import { qrCodeService } from "../../shared/utils/qrcode";
import { emitNotification } from "../../shared/socket";
import Stripe from "stripe";
import { bookingRepository } from "../bookings/booking.repository";

export class PaymentService {
  async createCheckoutSession(input: CreateCheckoutSessionInput) {
    const booking = await paymentRepository.getBookingByCode(input.bookingCode);
    if (!booking) {
      throw new Error("Booking not found");
    }

    const service = await paymentRepository.getServiceById(booking.serviceId);
    if (!service) {
      throw new Error("Service not found");
    }

    const servicePrice = parseFloat(service.price.toString());
    const bookingFee = parseFloat(service.bookingFee.toString());
    const remainingAmount = Math.max(0, servicePrice - bookingFee);
    const expiresAt = addMinutes(new Date(), 5); // 5 minutos para pagar

    // Cria a sessão de checkout no Stripe
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "brl",
            product_data: {
              name: `Taxa de Reserva - ${service.name}`,
              description: `Reserva para ${booking.bookingDate} às ${
                booking.bookingTime
              }. Valor restante (R$ ${remainingAmount.toFixed(
                2,
              )}) a ser pago no estabelecimento.`,
            },
            unit_amount: Math.round(bookingFee * 100), // Cobrar apenas a taxa de reserva
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${env.FRONTEND_URL}/confirmation/${booking.bookingCode}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.FRONTEND_URL}/cancel`,
      metadata: {
        bookingCode: booking.bookingCode,
        bookingId: String(booking.id),
      },
    });

    if (!session.url) {
      throw new Error("Failed to create Stripe session URL");
    }

    //atualiza os status do pagamento
    const payment = await paymentRepository.createPayment({
      bookingId: booking.id,
      stripeSessionId: session.id,
      amount: String(servicePrice),
      bookingFee: String(bookingFee),
      remainingAmount: String(remainingAmount),
      paymentMethod: "card",
      status: "pending",
      expiresAt,
    });

    return {
      paymentId: payment.id,
      remainingAmount,
      bookingCode: booking.bookingCode,
      sessionId: session.id,
      checkoutUrl: session.url, // URL para redirecionar o frontend
      stripePublicKey: env.STRIPE_PUBLIC_KEY,
    };
  }

  async getPaymentStatus(bookingCode: string) {
    const booking = await paymentRepository.getBookingByCode(bookingCode);
    if (!booking) return null;

    return paymentRepository.getPaymentByBookingId(booking.id);
  }

  async confirmPayment(bookingCode: string, session: Stripe.Checkout.Session) {
    const booking = await paymentRepository.getBookingByCode(bookingCode);
    if (!booking) throw new Error("Booking not found");

    const payment = await paymentRepository.getPaymentByBookingId(booking.id);
    if (!payment) throw new Error("Payment not found");

    const paymentSession = await paymentRepository.getPaymentByStripeSessionId(
      session.id,
    );
    if (!paymentSession) throw new Error("Payment session not found");

    if (payment.status === "completed") {
      console.log("pagamento status", payment.status == "completed");
      return { success: true }; // idempotência
    }

    // Gerar QR Code
    const qrCodeDataUrl = await qrCodeService.generateBookingQRCode(
      booking.bookingCode,
    );

    // Atualizar status do pagamento para "completed" e salvar o QR code
    await paymentRepository.updatePaymentStatus(
      payment.id,
      "completed",
      new Date(),
      qrCodeDataUrl,
    );

    await bookingRepository.updateStatus(booking.id, "confirmed");
    await bookingRepository.updatedStatusPayment(booking.id, "paid");

    // Emitir notificação de pagamento confirmado
    emitNotification({
      type: "payment_completed",
      bookingCode: booking.bookingCode,
      customerName: booking.customerName,
      timestamp: new Date().toISOString(),
    });

    return { success: true, qrCode: qrCodeDataUrl };
  }

  async failPayment(bookingCode: string) {
    const booking = await paymentRepository.getBookingByCode(bookingCode);
    if (!booking) throw new Error("Booking not found");

    const payment = await paymentRepository.getPaymentByBookingId(booking.id);
    if (!payment) throw new Error("Payment not found");

    // Se já estiver pago ou falhado, não faz nada
    if (payment.status === "completed" || payment.status === "failed") {
      return { success: true };
    }

    await paymentRepository.updatePaymentStatus(payment.id, "failed");
    await bookingRepository.updatedStatusPayment(booking.id, "failed");

    return { success: true };
  }

  async expirePayment(bookingCode: string) {
    const booking = await paymentRepository.getBookingByCode(bookingCode);
    if (!booking) throw new Error("Booking not found");

    const payment = await paymentRepository.getPaymentByBookingId(booking.id);
    if (!payment) throw new Error("Payment not found");

    // Se já estiver pago ou expirado, não faz nada
    if (payment.status === "completed" || payment.status === "expired") {
      return { success: true };
    }

    await paymentRepository.updatePaymentStatus(payment.id, "expired");
    await bookingRepository.updatedStatusPayment(booking.id, "expired");

    // Emitir notificação de pagamento expirado
    emitNotification({
      type: "payment_expired",
      bookingCode: booking.bookingCode,
      customerName: booking.customerName,
      timestamp: new Date().toISOString(),
    });

    return { success: true };
  }
}

export const paymentService = new PaymentService();
