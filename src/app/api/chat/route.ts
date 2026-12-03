import { after } from "next/server";
import { assertChatOwner, getAuthenticatedUser } from "@/lib/actions/ownership";
import { db } from "@/db";
import { chats, messages } from "@/db/schema";
import { AuthError, ForbiddenError } from "@/lib/error";
import {
    consumeMessageCredit,
    refundMessageCredit,
    CreditsExhaustedError,
} from "@/lib/subscription/credits";
import { eq } from "drizzle-orm";

const MAX_MESSAGE_LENGTH = 8000;
const HISTORY_LIMIT = 20;

interface ChatRequestBody {
    messages: { role: string; content: string }[];
    chatId: string;
}

export async function POST(req: Request) {
    let creditConsumed = false;
    let userId: string | null = null;

    try {
        const { messages: clientMessages, chatId } =
            (await req.json()) as ChatRequestBody;

        if (
            !chatId ||
            !Array.isArray(clientMessages) ||
            clientMessages.length === 0
        ) {
            return new Response("Missing Required Fields", { status: 400 });
        }

        const last = clientMessages[clientMessages.length - 1];
        const userContent =
            typeof last?.content === "string" ? last.content.trim() : "";

        if (!userContent || userContent.length > MAX_MESSAGE_LENGTH) {
            return new Response("Invalid Message", { status: 400 });
        }

        const user = await getAuthenticatedUser();
        userId = user.id;
        await assertChatOwner(user.id, chatId);

        await consumeMessageCredit(user.id);
        creditConsumed = true;

        await db.insert(messages).values({
            chatId,
            role: "user",
            content: userContent,
        });

        const recent = await db.query.messages.findMany({
            where: { chatId },
            orderBy: { createdAt: "desc" },
            limit: HISTORY_LIMIT,
        });
        const history = recent.reverse();

        if (history.length === 1) {
            const title =
                userContent.length > 40
                    ? userContent.slice(0, 37) + "..."
                    : userContent;

            after(async () => {
                try {
                    await db
                        .update(chats)
                        .set({ title })
                        .where(eq(chats.id, chatId));
                } catch (error) {
                    console.error("Failed To Update Chat Title", error);
                }
            });
        }

        let groqResponse: Response;
        try {
            groqResponse = await fetch(
                "https://api.groq.com/openai/v1/chat/completions",
                {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        model: "openai/gpt-oss-20b",
                        stream: true,
                        messages: [
                            {
                                role: "system",
                                content:
                                    "You Are Veyra AI, An Elite Software Engineering Assistant. Provide Crisp, High-End, Premium Structured Responses. Make Every Word First Letter Capital",
                            },
                            ...history.map(({ role, content }) => ({
                                role,
                                content,
                            })),
                        ],
                    }),
                    signal: req.signal,
                },
            );
        } catch (error) {
            await refundMessageCredit(user.id);
            console.error("Groq Fetch Failed", error);
            return new Response("Upstream Unavailable", { status: 502 });
        }

        if (!groqResponse.ok || !groqResponse.body) {
            await refundMessageCredit(user.id);
            console.error("Groq Raw Error:", await groqResponse.text());
            return new Response("AI Provider Error", { status: 502 });
        }

        const encoder = new TextEncoder();
        const decoder = new TextDecoder();
        let buffer = "";
        let accumulated = "";

        const handleLine = (
            line: string,
            controller: TransformStreamDefaultController<Uint8Array>,
        ) => {
            const cleaned = line.trim();
            if (!cleaned.startsWith("data: ") || cleaned === "data: [DONE]")
                return;

            try {
                const parsed = JSON.parse(cleaned.slice(6));
                const content: string =
                    parsed.choices?.[0]?.delta?.content ?? "";
                if (content) {
                    accumulated += content;
                    controller.enqueue(encoder.encode(content));
                }
            } catch (error) {
                console.error("Error Parsing Groq Chunk:", error);
            }
        };

        const transform = new TransformStream<Uint8Array, Uint8Array>({
            transform(chunk, controller) {
                buffer += decoder.decode(chunk, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() ?? "";
                for (const line of lines) handleLine(line, controller);
            },
            async flush(controller) {
                if (buffer) handleLine(buffer, controller);

                try {
                    if (accumulated.trim()) {
                        await db.insert(messages).values({
                            chatId,
                            role: "assistant",
                            content: accumulated,
                        });
                    }
                } catch (error) {
                    console.error("Error Saving Assistant Message:", error);
                }
            },
        });

        return new Response(groqResponse.body.pipeThrough(transform), {
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "no-store",
            },
        });
    } catch (error) {
        if (creditConsumed && userId) {
            await refundMessageCredit(userId).catch(() => {});
        }

        if (error instanceof AuthError) {
            return new Response("Unauthorized", { status: 401 });
        }
        if (error instanceof ForbiddenError) {
            return new Response("Forbidden", { status: 403 });
        }
        if (error instanceof CreditsExhaustedError) {
            return Response.json(
                { error: "You Have Used All Your Message Credits" },
                { status: 402 },
            );
        }

        console.error("Chat Route Error:", error);
        return new Response("Internal Server Error", { status: 500 });
    }
}
