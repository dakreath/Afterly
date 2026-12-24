import { Suspense } from "react";
import { RequestThread } from "@/components/requests/request-thread";

async function RequestPageContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RequestThread requestId={id} />;
}

export default function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="route-loading">Opening request…</div>}>
      <RequestPageContent params={params} />
    </Suspense>
  );
}