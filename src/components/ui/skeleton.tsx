import type { CSSProperties } from "react";

/** Grey shapes in the place of the content while it loads, so the page does not jump when it arrives. */
function Block({ height, width = "100%" }: { height: number; width?: CSSProperties["width"] }) {
  return <span className="skeleton" style={{ height, width }} />;
}

/** A page with a heading and a list. */
export function PageSkeleton() {
  return (
    <div className="screen-stack" role="status">
      <span className="sr-only">Loading…</span>
      <div className="skeleton-stack">
        <Block height={12} width={120} />
        <Block height={32} width={200} />
        <Block height={16} width="min(320px, 100%)" />
      </div>
      <Block height={41} />
      <div className="card-grid">
        {[0, 1, 2].map((item) => <Block height={124} key={item} />)}
      </div>
    </div>
  );
}

/** One request with its replies. */
export function ThreadSkeleton() {
  return (
    <div className="screen-stack thread-screen" role="status">
      <span className="sr-only">Opening request…</span>
      <Block height={16} width={90} />
      <Block height={190} />
      <Block height={72} width="80%" />
      <Block height={72} width="65%" />
    </div>
  );
}

/** One open chat. */
export function ChatSkeleton() {
  return (
    <div className="skeleton-stack chat-skeleton" role="status">
      <span className="sr-only">Opening chat…</span>
      <Block height={38} width={200} />
      <Block height={44} width="55%" />
      <Block height={44} width="40%" />
      <Block height={44} width="60%" />
    </div>
  );
}
