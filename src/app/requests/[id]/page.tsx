import { Suspense } from "react";
import { RequestThread } from "@/components/requests/request-thread";
import { ThreadSkeleton } from "@/components/ui/skeleton";

async function RequestPageContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RequestThread requestId={id} />;
}

export default function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<ThreadSkeleton />}>
      <RequestPageContent params={params} />
    </Suspense>
  );
}