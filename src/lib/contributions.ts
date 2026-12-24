import type { DemoState } from "@/lib/types";

/**
 * How many times a student has helped others: each reply on another student's question,
 * plus each question they talked through as the helper. Help on their own questions does not count.
 */
export function getContributions(state: DemoState, userId: string) {
  let total = 0;
  for (const request of state.requests) {
    if (request.authorId === userId) continue;
    total += request.replies.filter((reply) => reply.authorId === userId && !reply.deleted).length;
    if (request.chatPartnerId === userId) total += 1;
  }
  return total;
}
