"use server";

import { getOrCreateSubscription } from "../subscription/credits";
import { getAuthenticatedUser } from "./ownership";

export async function getUserSubscription() {
    try {
        const user = await getAuthenticatedUser();
        const subscription = await getOrCreateSubscription(user.id);

        return {
            planType: subscription.planType,
            status: subscription.status,
            creditsAllowed: subscription.creditsAllowed,
            creditsUsed: subscription.creditsUsed,
            stripeCustomerId: subscription.stripeCustomerId,
        };
    } catch (error) {
        console.error("Error In Get User Subscription", error);
        return;
    }
}
