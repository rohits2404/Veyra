"use server";

import { db } from "@/db";
import { getAuthenticatedUser } from "./ownership";
import { profileSchema } from "../validation/profile";
import { profiles } from "@/db/schema";
import { revalidatePath } from "next/cache";

export async function getUserMetadata() {
    try {
        const user = await getAuthenticatedUser();

        const userProfile = await db.query.profiles.findFirst({
            where: { id: user.id },
        });

        const metadataAvatar =
            typeof user.user_metadata?.avatar_url === "string"
                ? user.user_metadata.avatar_url
                : typeof user.user_metadata?.picture === "string"
                  ? user.user_metadata.picture
                  : "";

        return {
            id: user.id,
            email: user.email,
            fullName:
                userProfile?.fullName ||
                user.user_metadata?.full_name ||
                "User",
            avatarUrl: userProfile?.avatarUrl || metadataAvatar || "",
        };
    } catch (error) {
        console.error("Error In Get User Metadata:", error);
        return null;
    }
}

export async function updateProfile(input: {
    fullName: string;
    avatarUrl?: string;
}) {
    try {
        const user = await getAuthenticatedUser();
        const parsed = profileSchema.safeParse({ fullName: input.fullName });

        if (!parsed.success) {
            return {
                success: false as const,
                error:
                    parsed.error.issues[0]?.message ?? "Invalid Profile Data",
            };
        }

        const avatarUpdate =
            input.avatarUrl !== undefined ? { avatarUrl: input.avatarUrl } : {};

        await db
            .insert(profiles)
            .values({
                id: user.id,
                fullName: parsed.data.fullName,
                avatarUrl: input.avatarUrl ?? null,
            })
            .onConflictDoUpdate({
                target: profiles.id,
                set: {
                    fullName: parsed.data.fullName,
                    ...avatarUpdate,
                },
            });

        revalidatePath("/dashboard");
        revalidatePath("/dashboard/settings");

        return { success: true as const };
    } catch (error) {
        const errorMessage =
            error instanceof Error
                ? error.message
                : "Failed To Update The Profile";
        console.error("Error In Update Profile:", error);
        return { success: false as const, error: errorMessage };
    }
}
