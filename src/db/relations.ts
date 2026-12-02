import { defineRelations } from "drizzle-orm";
import * as schema from "./schema";

export const relations = defineRelations(schema, (r) => ({
    profiles: {
        workspaces: r.many.workspaces(),
        prompts: r.many.prompts(),
        subscription: r.one.subscriptions({
            from: r.profiles.id,
            to: r.subscriptions.profileId,
        }),
    },
    workspaces: {
        profile: r.one.profiles({
            from: r.workspaces.profileId,
            to: r.profiles.id,
            optional: false,
        }),
        chats: r.many.chats(),
        prompts: r.many.prompts(),
    },
    chats: {
        workspace: r.one.workspaces({
            from: r.chats.workspaceId,
            to: r.workspaces.id,
            optional: false,
        }),
        messages: r.many.messages(),
    },
    messages: {
        chat: r.one.chats({
            from: r.messages.chatId,
            to: r.chats.id,
            optional: false,
        }),
    },
    subscriptions: {
        profile: r.one.profiles({
            from: r.subscriptions.profileId,
            to: r.profiles.id,
            optional: false,
        }),
    },
    prompts: {
        profile: r.one.profiles({
            from: r.prompts.profileId,
            to: r.profiles.id,
            optional: false,
        }),
        workspace: r.one.workspaces({
            from: r.prompts.workspaceId,
            to: r.workspaces.id,
        }),
    },
}));
