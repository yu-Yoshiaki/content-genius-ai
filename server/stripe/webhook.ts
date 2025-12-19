import { Router, raw } from "express";
import { constructWebhookEvent } from "./stripe";
import { updateUserSubscription } from "../db";
import { getDb } from "../db";
import { users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

const router = Router();

// Webhook endpoint - must use raw body for signature verification
router.post(
  "/webhook",
  raw({ type: "application/json" }),
  async (req, res) => {
    const signature = req.headers["stripe-signature"] as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error("[Webhook] STRIPE_WEBHOOK_SECRET not configured");
      return res.status(500).json({ error: "Webhook secret not configured" });
    }

    let event;

    try {
      event = constructWebhookEvent(req.body, signature, webhookSecret);
    } catch (err: any) {
      console.error("[Webhook] Signature verification failed:", err.message);
      return res.status(400).json({ error: `Webhook Error: ${err.message}` });
    }

    // Handle test events
    if (event.id.startsWith("evt_test_")) {
      console.log("[Webhook] Test event detected, returning verification response");
      return res.json({ verified: true });
    }

    console.log(`[Webhook] Received event: ${event.type} (${event.id})`);

    try {
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object;
          const userId = session.metadata?.user_id;
          const customerId = session.customer as string;
          const subscriptionId = session.subscription as string;

          if (userId) {
            console.log(`[Webhook] Checkout completed for user ${userId}`);
            
            // Determine plan from price
            // For now, default to starter - in production, check the price ID
            await updateUserSubscription(parseInt(userId), {
              stripeCustomerId: customerId,
              subscriptionId: subscriptionId,
              subscriptionStatus: "starter",
            });
          }
          break;
        }

        case "customer.subscription.updated": {
          const subscription = event.data.object;
          const customerId = subscription.customer as string;
          
          // Find user by customer ID
          const db = await getDb();
          if (db) {
            const [user] = await db
              .select()
              .from(users)
              .where(eq(users.stripeCustomerId, customerId))
              .limit(1);

            if (user) {
              const status = subscription.status;
              let planStatus: "free" | "starter" | "pro" | "enterprise" = "free";
              
              if (status === "active" || status === "trialing") {
                // Check the price to determine plan
                // For simplicity, keeping current plan
                planStatus = user.subscriptionStatus as typeof planStatus;
              }

              const subAny = subscription as any;
              await updateUserSubscription(user.id, {
                subscriptionStatus: planStatus,
                subscriptionEndDate: subAny.current_period_end
                  ? new Date(subAny.current_period_end * 1000)
                  : undefined,
              });
            }
          }
          break;
        }

        case "customer.subscription.deleted": {
          const subscription = event.data.object;
          const customerId = subscription.customer as string;

          const db = await getDb();
          if (db) {
            const [user] = await db
              .select()
              .from(users)
              .where(eq(users.stripeCustomerId, customerId))
              .limit(1);

            if (user) {
              await updateUserSubscription(user.id, {
                subscriptionStatus: "free",
                subscriptionId: undefined,
              });
            }
          }
          break;
        }

        case "invoice.paid": {
          const invoice = event.data.object;
          console.log(`[Webhook] Invoice paid: ${invoice.id}`);
          // Could send confirmation email here
          break;
        }

        case "invoice.payment_failed": {
          const invoice = event.data.object;
          console.log(`[Webhook] Invoice payment failed: ${invoice.id}`);
          // Could send notification email here
          break;
        }

        default:
          console.log(`[Webhook] Unhandled event type: ${event.type}`);
      }

      res.json({ received: true });
    } catch (err: any) {
      console.error(`[Webhook] Error processing event: ${err.message}`);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  }
);

export default router;
