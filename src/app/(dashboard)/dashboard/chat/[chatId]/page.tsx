import { ChatInterface } from "@/components/shared/dashboard/chat/chat-interface";
import { db } from "@/db";
import { assertChatOwner, getAuthenticatedUser } from "@/lib/actions/ownership";
import { getUserMetadata } from "@/lib/actions/user";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

interface ChatPageProps {
    params: Promise<{
        chatId: string;
    }>;
}

const ChatPage = async ({ params }: ChatPageProps) => {
    const { chatId } = await params;

    if (!chatId) {
        notFound();
    }

    const user = await getAuthenticatedUser().catch(() => null);
    if (!user) {
        notFound();
    }

    const currentChat = await assertChatOwner(user.id, chatId).catch(
        () => null,
    );
    if (!currentChat) {
        notFound();
    }

    const [initialMessages, userMetadata] = await Promise.all([
        db.query.messages.findMany({
            where: { chatId },
            orderBy: { createdAt: "asc" },
        }),
        getUserMetadata(),
    ]);

    const formattedMessages = initialMessages.map(({ id, role, content }) => ({
        id,
        role,
        content,
    }));

    return (
        <div className="flex flex-1 flex-col bg-transparent h-full overflow-hidden">
            <div className="h-14 border-b border-border/40 flex items-center justify-between px-4 sm:px-8 shrink-0 bg-background/80 backdrop-blur-sm z-10">
                <div className="flex items-center gap-2 min-w-0">
                    <Link
                        href={`/dashboard?workspaceId=${currentChat.workspaceId}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/60 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
                        aria-label="Back to workspace chats"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Link>

                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <h2 className="text-xs font-semibold text-foreground truncate max-w-md">
                        {currentChat.title}
                    </h2>
                </div>
            </div>

            <ChatInterface
                chatId={chatId}
                workspaceId={currentChat.workspaceId}
                initialMessages={formattedMessages}
                userAvatarUrl={userMetadata?.avatarUrl ?? ""}
                userFullName={userMetadata?.fullName ?? "user"}
            />
        </div>
    );
};

export default ChatPage;
