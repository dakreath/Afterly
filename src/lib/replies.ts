import type { PublicReply } from "@/lib/types";

/** Replies that still count: deleted ones stay only as placeholders. */
export function replyCount(replies: PublicReply[]) {
  return replies.filter((reply) => !reply.deleted).length;
}
