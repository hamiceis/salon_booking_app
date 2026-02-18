import { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import Stripe from "stripe";
import { stripe } from "../../shared/providers/stripe";
import { env } from "../../config/env";
import {
  CreateCheckoutSessionInput,
  GetPaymentStatusInput,
  webhookSchema,
} from "./payment.schema";
import { paymentService } from "./payment.service";

export function PaymentController() {
  async function createCheckoutSession(
    req: FastifyRequest<{ Body: CreateCheckoutSessionInput }>,
    reply: FastifyReply
  ) {
    try {
      const result = await paymentService.createCheckoutSession(req.body);
      return reply.send(result);
    } catch (error: any) {
      req.log.error(error);
      if (
        error.message === "Booking not found" ||
        error.message === "Service not found"
      ) {
        return reply.status(404).send({ error: error.message });
      }
      return reply
        .status(500)
        .send({ error: "Falha ao criar sessão de checkout" });
    }
  }

  async function getPaymentStatus(
    req: FastifyRequest<{ Params: GetPaymentStatusInput }>,
    reply: FastifyReply
  ) {
    const { bookingCode } = req.params;
    const payment = await paymentService.getPaymentStatus(bookingCode);

    // É aceitável retornar null se nenhum pagamento existir ainda, ou 404.
    // Enviar null com 200 é aceitável para "nenhum pagamento iniciado".
    return payment || null;
  }



  async function handleWebhook(
    req: FastifyRequest<{ Body: z.infer<typeof webhookSchema> }>,
    reply: FastifyReply
  ) {
    const signature = req.headers["stripe-signature"];

    if (!signature) {
      req.log.error("Webhook missing signature");
      return reply.status(400).send({ error: "Missing stripe-signature" });
    }

    let event: Stripe.Event;

    try {
      // Usar req.rawBody fornecido pelo plugin fastify-raw-body
      const payload = req.rawBody || JSON.stringify(req.body);

      // Garantir que seja buffer ou string
      const payloadString = Buffer.isBuffer(payload)
        ? payload
        : payload.toString();

      event = stripe.webhooks.constructEvent(
        payloadString,
        signature,
        env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err: any) {
      req.log.error(`Webhook signature verification failed: ${err.message}`);
      return reply.status(400).send({ error: `Webhook Error: ${err.message}` });
    }

    req.log.info({ msg: "Stripe Webhook received", type: event.type });

    try {
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object as Stripe.Checkout.Session;
          const bookingCode = session.metadata?.bookingCode;
          

          
          if (bookingCode && session) {
            await paymentService.confirmPayment(bookingCode, session);
            req.log.info(`Payment confirmed for booking ${bookingCode}`);
          }
          break;
        }

        case "checkout.session.expired": {
          const session = event.data.object as Stripe.Checkout.Session;
          const bookingCode = session.metadata?.bookingCode;

          if (bookingCode) {
            await paymentService.expirePayment(bookingCode);
            req.log.info(`Payment expired for booking ${bookingCode}`);
          }
          break;
        }

        case "checkout.session.async_payment_failed": {
          const session = event.data.object as Stripe.Checkout.Session;
          const bookingCode = session.metadata?.bookingCode;

          if (bookingCode) {
            await paymentService.failPayment(bookingCode);
            req.log.info(`Payment failed for booking ${bookingCode}`);
          }
          break;
        }

        // Adicionando suporte para payment_intent.payment_failed se necessário no futuro
        // Geralmente checkout.session.async_payment_failed cobre falhas assíncronas de checkout
        default:
          req.log.info(`Unhandled event type ${event.type}`);
      }
    } catch (error: any) {
      req.log.error(`Failed to process webhook event: ${error.message}`);
      // Não retornar erro 500 para o Stripe não ficar retentando se for erro de lógica nossa
      // Apenas logamos o erro.
    }

    return reply.send({ received: true });
  }

  return {
    createCheckoutSession,
    getPaymentStatus,
    handleWebhook,
  };
}

export const paymentController = PaymentController();
