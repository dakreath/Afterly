import { Suspense } from "react";
import { PrivateChat } from "@/components/chat/private-chat";
import { ChatSkeleton } from "@/components/ui/skeleton";

async function ChatPageContent({ params }: { params: Promise<{ requestId: string }> }) {
  const { requestId } = await params;
  return <PrivateChat requestId={requestId} />;
}

export default function ChatPage({ params }: { params: Promise<{ requestId: string }> }) {
  return (
    <Suspense fallback={<ChatSkeleton />}>
      <ChatPageContent params={params} />
    </Suspense>
  );
}