import Stripe from "stripe";
import { PLAN_TIER_ORDER } from "@/constants";
import { StripePlan } from "./plan-types";

export function mapPriceToPlan(price: Stripe.Price): StripePlan | null {
    const product = price.product;

    if (!product || typeof product === "string" || "deleted" in product)
        return null;

    if (!product.active) return null;

    const planType = product.metadata?.plan_type;
    const creditsRaw = product.metadata?.credits_allowed;

    // Only products explicitly tagged as plans
    if (!planType || !(planType in PLAN_TIER_ORDER)) return null;
    if (!creditsRaw) return null;

    const creditsAllowed = Number.parseInt(creditsRaw, 10);
    if (!Number.isFinite(creditsAllowed)) return null;

    return {
        priceId: price.id,
        name: product.name,
        description: product.description,
        amount: price.unit_amount,
        currency: price.currency,
        interval: price.recurring?.interval ?? null,
        planType,
        creditsAllowed,
    };
}
