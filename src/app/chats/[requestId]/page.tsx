import { Suspense } from "react";
import { PrivateChat } from "@/components/chat/private-chat";

async function ChatPageContent({ params }: { params: Promise<{ requestId: string }> }) {
  const { requestId } = await params;
  return <PrivateChat requestId={requestId} />;
}

export default function ChatPage({ params }: { params: Promise<{ requestId: string }> }) {
  return (
    <Suspense fallback={<div className="route-loading">Opening chat…</div>}>
      <ChatPageContent params={params} />
    </Suspense>
  );
}