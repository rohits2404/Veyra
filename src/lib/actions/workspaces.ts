"use server";

import { db } from "@/db";
import { getAuthenticatedUser } from "./ownership";
import { workspaces } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";

export async function getWorkspaces() {
    try {
        const user = await getAuthenticatedUser();

        const userWorkspaces = await db.query.workspaces.findMany({
            where: { profileId: user.id },
            orderBy: { createdAt: "desc" },
        });

        return userWorkspaces;
    } catch (error) {
        console.error("Error Fetching Workspaces", error);
        return [];
    }
}

export async function createWorkspace(name: string) {
    try {
        const user = await getAuthenticatedUser();

        const trimmed = name.trim();
        if (!trimmed) throw new Error("Workspace Name Is Required");

        const [newWorkspace] = await db
            .insert(workspaces)
            .values({
                name: trimmed,
                profileId: user.id,
            })
            .returning();

        revalidatePath("/dashboard");

        return { success: true, data: newWorkspace };
    } catch (error) {
        const errorMessage =
            error instanceof Error
                ? error.message
                : "Failed To Create Workspace";
        console.error("Error Creating Workspace:", error);
        return { success: false, error: errorMessage };
    }
}

export async function updateWorkspace(id: string, newName: string) {
    try {
        const user = await getAuthenticatedUser();

        const trimmed = newName.trim();
        if (!trimmed) throw new Error("Workspace Name Is Required");

        const [updatedWorkspace] = await db
            .update(workspaces)
            .set({ name: trimmed })
            .where(
                and(eq(workspaces.id, id), eq(workspaces.profileId, user.id)),
            )
            .returning();

        if (!updatedWorkspace) {
            return {
                success: false,
                error: "Workspace Not Found Or Unauthorized",
            };
        }

        revalidatePath("/dashboard");
        return { success: true, data: updatedWorkspace };
    } catch (error) {
        const errorMessage =
            error instanceof Error
                ? error.message
                : "Failed To Update Workspace";
        console.error("Error Updating Workspace:", error);
        return { success: false, error: errorMessage };
    }
}

export async function deleteWorkspace(id: string) {
    try {
        const user = await getAuthenticatedUser();

        const [deletedWorkspace] = await db
            .delete(workspaces)
            .where(
                and(eq(workspaces.id, id), eq(workspaces.profileId, user.id)),
            )
            .returning();

        if (!deletedWorkspace) {
            return {
                success: false,
                error: "Workspace Not Found Or Unauthorized",
            };
        }

        revalidatePath("/dashboard");
        return { success: true };
    } catch (error) {
        const errorMessage =
            error instanceof Error
                ? error.message
                : "Failed To Delete Workspace";
        console.error("Error Deleting Workspace:", error);
        return { success: false, error: errorMessage };
    }
}
