"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { initialDemoState } from "@/lib/sample-data";
import type {
  ChatMessage,
  DemoNotification,
  DemoState,
  HelpRequest,
  ImageAttachment,
  NotificationKind,
  PublicReply,
  Student,
} from "@/lib/types";

interface DemoContextValue {
  state: DemoState;
  ready: boolean;
  currentUser: Student;
  unreadCount: number;
  signIn: (email: string) => boolean;
  join: (name: string, email: string) => boolean;
  signOut: () => void;
  updateProfile: (profile: Pick<Student, "name" | "nickname" | "showNameAs" | "photo" | "helpCourseIds">) => void;
  addRequest: (courseId: string, question: string, attachment?: ImageAttachment) => string;
  addReply: (requestId: string, body: string, parentId?: string, image?: ImageAttachment) => void;
  startPrivateChat: (requestId: string, helperId: string) => boolean;
  sendChatMessage: (requestId: string, body: string, image?: ImageAttachment) => void;
  sendVoiceNote: (requestId: string, dataUrl: string, mimeType: string, durationSeconds: number) => void;
  resolveRequest: (requestId: string) => void;
  /** The asker marks one reply as the accepted answer, or clears it with no reply id. */
  acceptReply: (requestId: string, replyId?: string) => void;
  /** Marks the given notifications read, or all of yours when no ids are given. */
  markNotificationsRead: (notificationIds?: string[]) => void;
  reactToMessage: (requestId: string, messageId: string, emoji: string) => void;
  reactToReply: (requestId: string, replyId: string, emoji: string) => void;
  editChatMessage: (requestId: string, messageId: string, body: string) => void;
  deleteChatMessage: (requestId: string, messageId: string) => void;
  editReply: (requestId: string, replyId: string, body: string) => void;
  deleteReply: (requestId: string, replyId: string) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

/** One reaction per person: choosing the same emoji again removes it, another emoji replaces it. */
function toggleReaction(reactions: Record<string, string> | undefined, userId: string, emoji: string) {
  const next = { ...reactions };
  if (next[userId] === emoji) delete next[userId];
  else next[userId] = emoji;
  return next;
}

function makeId(prefix: string) {
  const suffix = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
  return `${prefix}-${suffix}`;
}

function makeNotification(
  recipientId: string,
  requestId: string,
  kind: NotificationKind,
  text: string,
  actorId: string,
): DemoNotification {
  return {
    id: makeId("notification"),
    recipientId,
    actorId,
    requestId,
    kind,
    text,
    createdAt: new Date().toISOString(),
    read: false,
  };
}

/** Demo only: how long a sample student takes to answer you, so you can hear a notification arrive. */
const demoAnswerDelay = 4000;

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(initialDemoState);
  const ready = true;

  const currentUser =
    state.students.find((student) => student.id === state.currentUserId) ?? state.students[0];
  const unreadCount = state.notifications.filter(
    (notification) => notification.recipientId === currentUser.id && !notification.read,
  ).length;

  function signIn(email: string) {
    const student = state.students.find(
      (candidate) => candidate.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!student) return false;
    setState((previous) => ({ ...previous, currentUserId: student.id }));
    return true;
  }

  function join(name: string, email: string) {
    const cleanEmail = email.trim().toLowerCase();
    if (state.students.some((student) => student.email.toLowerCase() === cleanEmail)) return false;
    const student: Student = { id: makeId("student"), name: name.trim(), email: cleanEmail };
    setState((previous) => ({
      ...previous,
      students: [...previous.students, student],
      currentUserId: student.id,
    }));
    return true;
  }

  function signOut() {
    setState((previous) => ({ ...previous, currentUserId: "maya" }));
  }

  /** Your own profile: full name, nickname, how your name appears, and the courses you can help with. */
  function updateProfile(profile: Pick<Student, "name" | "nickname" | "showNameAs" | "photo" | "helpCourseIds">) {
    const name = profile.name.trim();
    if (!name) return;
    setState((previous) => ({
      ...previous,
      students: previous.students.map((student) =>
        student.id === currentUser.id
          ? { ...student, name, nickname: profile.nickname?.trim() || undefined, showNameAs: profile.showNameAs, photo: profile.photo, helpCourseIds: profile.helpCourseIds }
          : student,
      ),
    }));
  }

  function addRequest(courseId: string, question: string, attachment?: ImageAttachment) {
    const requestId = makeId("request");
    const now = new Date().toISOString();
    // The first line is the title and the rest is the text, so a one-line question shows once.
    const [firstLine, ...moreLines] = question.trim().split("\n");
    const request: HelpRequest = {
      id: requestId,
      courseId,
      authorId: currentUser.id,
      title: firstLine.trim(),
      body: moreLines.join("\n").trim(),
      createdAt: now,
      updatedAt: now,
      status: "open",
      replies: [],
      attachment,
      chatMessages: [],
    };
    setState((previous) => ({ ...previous, requests: [request, ...previous.requests] }));
    // Demo: a classmate replies a few seconds later.
    const classmate = state.students.find((student) => student.id !== currentUser.id);
    if (classmate) {
      const askerId = currentUser.id;
      window.setTimeout(() => {
        const answer: PublicReply = {
          id: makeId("reply"),
          authorId: classmate.id,
          body: "Good question! Write down what you already know, then work through it one step at a time. Where do you get stuck?",
          createdAt: new Date().toISOString(),
        };
        const notice = makeNotification(askerId, requestId, "reply", "Replied to your request.", classmate.id);
        setState((previous) => ({
          ...previous,
          requests: previous.requests.map((item) =>
            item.id === requestId ? { ...item, updatedAt: answer.createdAt, replies: [...item.replies, answer] } : item,
          ),
          notifications: [notice, ...previous.notifications],
        }));
      }, demoAnswerDelay);
    }
    return requestId;
  }

  function addReply(requestId: string, body: string, parentId?: string, image?: ImageAttachment) {
    const request = state.requests.find((item) => item.id === requestId);
    if (!request) return;
    const parent = parentId ? request.replies.find((item) => item.id === parentId) : undefined;
    const reply: PublicReply = {
      id: makeId("reply"),
      authorId: currentUser.id,
      body: body.trim(),
      createdAt: new Date().toISOString(),
      // Answers stay under the exact reply they answer, at any depth.
      parentId: parent?.id,
      image,
    };
    const recipientId = parent
      ? parent.authorId
      : request.authorId === currentUser.id ? request.chatPartnerId : request.authorId;
    const notification =
      recipientId && recipientId !== currentUser.id
        ? makeNotification(
            recipientId,
            requestId,
            "reply",
            parent
              ? "Replied to your reply."
              : request.authorId === currentUser.id
                ? "Replied to a request you're helping with."
                : "Replied to your request.",
            currentUser.id,
          )
        : null;
    setState((previous) => ({
      ...previous,
      requests: previous.requests.map((item) =>
        item.id === requestId
          ? { ...item, updatedAt: reply.createdAt, replies: [...item.replies, reply] }
          : item,
      ),
      notifications: notification
        ? [notification, ...previous.notifications]
        : previous.notifications,
    }));
  }

  function startPrivateChat(requestId: string, helperId: string) {
    const request = state.requests.find((item) => item.id === requestId);
    if (!request || request.authorId !== currentUser.id) return false;
    const chatPartnerId = helperId;
    if (!chatPartnerId || !request.replies.some((reply) => reply.authorId === chatPartnerId)) return false;
    if (request.chatPartnerId && request.chatPartnerId !== chatPartnerId) return false;
    setState((previous) => ({
      ...previous,
      requests: previous.requests.map((item) =>
        item.id === requestId ? { ...item, chatPartnerId } : item,
      ),
    }));
    return true;
  }

  function sendChatMessage(requestId: string, body: string, image?: ImageAttachment) {
    const request = state.requests.find((item) => item.id === requestId);
    if (!request?.chatPartnerId || (!body.trim() && !image)) return;
    const message: ChatMessage = {
      id: makeId("message"),
      authorId: currentUser.id,
      body: body.trim(),
      createdAt: new Date().toISOString(),
      image,
    };
    const recipientId =
      request.authorId === currentUser.id ? request.chatPartnerId : request.authorId;
    const notification =
      recipientId !== currentUser.id
        ? makeNotification(
            recipientId,
            requestId,
            "message",
            image && !message.body ? "Sent a photo." : "Sent you a message.",
            currentUser.id,
          )
        : null;
    setState((previous) => ({
      ...previous,
      requests: previous.requests.map((item) =>
        item.id === requestId
          ? { ...item, updatedAt: message.createdAt, chatMessages: [...item.chatMessages, message] }
          : item,
      ),
      notifications: notification
        ? [notification, ...previous.notifications]
        : previous.notifications,
    }));
    // Demo: the other student answers a few seconds later.
    const senderId = currentUser.id;
    window.setTimeout(() => {
      const answer: ChatMessage = {
        id: makeId("message"),
        authorId: recipientId,
        body: "Got it, thanks! That makes sense now.",
        createdAt: new Date().toISOString(),
      };
      const notice = makeNotification(senderId, requestId, "message", "Sent you a message.", recipientId);
      setState((previous) => ({
        ...previous,
        requests: previous.requests.map((item) =>
          item.id === requestId
            ? { ...item, updatedAt: answer.createdAt, chatMessages: [...item.chatMessages, answer] }
            : item,
        ),
        notifications: [notice, ...previous.notifications],
      }));
    }, demoAnswerDelay);
  }

  function sendVoiceNote(requestId: string, dataUrl: string, mimeType: string, durationSeconds: number) {
    const request = state.requests.find((item) => item.id === requestId);
    if (!request?.chatPartnerId) return;
    const message = {
      id: makeId("voice-note"),
      authorId: currentUser.id,
      body: "",
      createdAt: new Date().toISOString(),
      voiceDataUrl: dataUrl,
      voiceMimeType: mimeType,
      voiceDurationSeconds: durationSeconds,
    };
    const recipientId =
      request.authorId === currentUser.id ? request.chatPartnerId : request.authorId;
    const notification =
      recipientId !== currentUser.id
        ? makeNotification(recipientId, requestId, "message", "Sent a voice note.", currentUser.id)
        : null;
    setState((previous) => ({
      ...previous,
      requests: previous.requests.map((item) =>
        item.id === requestId
          ? { ...item, updatedAt: message.createdAt, chatMessages: [...item.chatMessages, message] }
          : item,
      ),
      notifications: notification
        ? [notification, ...previous.notifications]
        : previous.notifications,
    }));
  }

  function resolveRequest(requestId: string) {
    const request = state.requests.find((item) => item.id === requestId);
    if (!request || request.authorId !== currentUser.id) return;
    setState((previous) => ({
      ...previous,
      requests: previous.requests.map((request) =>
        request.id === requestId ? { ...request, status: "resolved" } : request,
      ),
    }));
  }

  function acceptReply(requestId: string, replyId?: string) {
    const request = state.requests.find((item) => item.id === requestId);
    if (!request || request.authorId !== currentUser.id) return;
    setState((previous) => ({
      ...previous,
      requests: previous.requests.map((request) =>
        request.id === requestId ? { ...request, acceptedReplyId: replyId } : request,
      ),
    }));
  }

  /** One reaction per person per message; choosing the same emoji again removes it. */
  function reactToMessage(requestId: string, messageId: string, emoji: string) {
    const request = state.requests.find((item) => item.id === requestId);
    if (!request || (request.authorId !== currentUser.id && request.chatPartnerId !== currentUser.id)) return;
    setState((previous) => ({
      ...previous,
      requests: previous.requests.map((item) =>
        item.id === requestId
          ? {
              ...item,
              chatMessages: item.chatMessages.map((message) =>
                message.id === messageId ? { ...message, reactions: toggleReaction(message.reactions, currentUser.id, emoji) } : message,
              ),
            }
          : item,
      ),
    }));
  }

  /** Applies a change to one of the current student's own chat messages. */
  function changeOwnMessage(requestId: string, messageId: string, change: (message: ChatMessage) => ChatMessage) {
    setState((previous) => ({
      ...previous,
      requests: previous.requests.map((item) =>
        item.id === requestId
          ? {
              ...item,
              chatMessages: item.chatMessages.map((message) =>
                message.id === messageId && message.authorId === currentUser.id && !message.deleted ? change(message) : message,
              ),
            }
          : item,
      ),
    }));
  }

  /** The author can change a text message's words; it is then marked edited. */
  function editChatMessage(requestId: string, messageId: string, body: string) {
    if (!body.trim()) return;
    changeOwnMessage(requestId, messageId, (message) =>
      message.body === body.trim() ? message : { ...message, body: body.trim(), edited: true },
    );
  }

  /** The author can delete a message; only a "deleted" placeholder stays, with nothing of what was sent. */
  function deleteChatMessage(requestId: string, messageId: string) {
    changeOwnMessage(requestId, messageId, (message) => ({
      id: message.id,
      authorId: message.authorId,
      body: "",
      createdAt: message.createdAt,
      deleted: true,
    }));
  }

  /** Applies a change to one of the current student's own public replies. */
  function changeOwnReply(requestId: string, replyId: string, change: (reply: PublicReply) => PublicReply) {
    setState((previous) => ({
      ...previous,
      requests: previous.requests.map((item) =>
        item.id === requestId
          ? {
              ...item,
              replies: item.replies.map((reply) =>
                reply.id === replyId && reply.authorId === currentUser.id && !reply.deleted ? change(reply) : reply,
              ),
            }
          : item,
      ),
    }));
  }

  function editReply(requestId: string, replyId: string, body: string) {
    if (body.trim().length < 2) return;
    changeOwnReply(requestId, replyId, (reply) =>
      reply.body === body.trim() ? reply : { ...reply, body: body.trim(), edited: true },
    );
  }

  /** Keeps only a placeholder so answers under the reply still make sense. */
  function deleteReply(requestId: string, replyId: string) {
    changeOwnReply(requestId, replyId, (reply) => ({
      id: reply.id,
      authorId: reply.authorId,
      body: "",
      createdAt: reply.createdAt,
      parentId: reply.parentId,
      deleted: true,
    }));
  }

  /** Any student can react to a public reply, one emoji each, the same way as in chat. */
  function reactToReply(requestId: string, replyId: string, emoji: string) {
    setState((previous) => ({
      ...previous,
      requests: previous.requests.map((item) =>
        item.id === requestId
          ? {
              ...item,
              replies: item.replies.map((reply) =>
                reply.id === replyId ? { ...reply, reactions: toggleReaction(reply.reactions, currentUser.id, emoji) } : reply,
              ),
            }
          : item,
      ),
    }));
  }

  function markNotificationsRead(notificationIds?: string[]) {
    setState((previous) => ({
      ...previous,
      notifications: previous.notifications.map((notification) =>
        (notificationIds ? notificationIds.includes(notification.id) : notification.recipientId === previous.currentUserId)
          ? { ...notification, read: true }
          : notification,
      ),
    }));
  }

  const value: DemoContextValue = {
    state,
    ready,
    currentUser,
    unreadCount,
    signIn,
    join,
    signOut,
    updateProfile,
    addRequest,
    addReply,
    reactToReply,
    editChatMessage,
    deleteChatMessage,
    editReply,
    deleteReply,
    startPrivateChat,
    sendChatMessage,
    sendVoiceNote,
    resolveRequest,
    acceptReply,
    markNotificationsRead,
    reactToMessage,
  };

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used inside DemoProvider");
  return context;
}