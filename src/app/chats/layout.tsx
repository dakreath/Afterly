import type { ReactNode } from "react";
import { ChatsSplit } from "@/components/chat/private-chat";

/** The chat list stays in place while you move between chats. */
export default function ChatsLayout({ children }: { children: ReactNode }) {
  return <ChatsSplit>{children}</ChatsSplit>;
}
