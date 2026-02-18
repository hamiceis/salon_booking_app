import Stripe from "stripe";
import { env } from "../../config/env";

/**
 * Instância global do cliente Stripe.
 * Configurada com a chave secreta definida nas variáveis de ambiente.
 */
export const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-12-15.clover",
  typescript: true,
});
