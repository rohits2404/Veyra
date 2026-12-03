import { unstable_cache } from "next/cache";
import { getStripe } from "./client";
import { mapPriceToPlan } from "./map-price-to-plan";
import { StripePlan } from "./plan-types";
import Stripe from "stripe";

async function fetchStripePlans(): Promise<StripePlan[]> {
    const stripe = getStripe();
    const prices = await stripe.prices.list({
        active: true,
        type: "recurring",
        expand: ["data.product"],
        limit: 100,
    });

    console.log(
        prices.data.map((p) => {
            const prod = p.product as Stripe.Product;
            return {
                price: p.id,
                product: prod.name,
                active: prod.active,
                metadata: prod.metadata,
            };
        }),
    );

    const plans = prices.data
        .map(mapPriceToPlan)
        .filter((plan): plan is StripePlan => plan !== null)
        .sort((a, b) => (a.amount ?? 0) - (b.amount ?? 0));

    return plans;
}

export const getStripePlans = unstable_cache(
    fetchStripePlans,
    ["stripe-plans"],
    { revalidate: 3600 },
);
