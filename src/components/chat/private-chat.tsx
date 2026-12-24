"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Ban, LockKeyhole, MessageCircle, Mic, PanelLeftClose, PanelLeftOpen, Paperclip, Pencil, X } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { displayName } from "@/lib/names";
import { Avatar } from "@/components/ui/avatar";
import { formatClockTime, formatDayLabel, formatListTime } from "@/lib/format";
import { readImageFile } from "@/lib/read-image";
import type { ChatMessage, ImageAttachment } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { EmojiInsert } from "@/components/ui/emoji-insert";
import { MessageMenu } from "@/components/ui/message-menu";
import { ReactionChips, ReactionPicker } from "@/components/ui/reactions";
import { RichText } from "@/components/ui/rich-text";
import { SendButton } from "@/components/ui/send-button";
import { Textarea } from "@/components/ui/textarea";
import { useTypingSounds } from "@/components/ui/use-typing-sounds";

/** Your private chats, newest first. */
function useMyChats() {
  const { state, currentUser } = useDemo();
  return state.requests
    .filter((request) => request.chatPartnerId && (request.authorId === currentUser.id || request.chatPartnerId === currentUser.id))
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

/**
 * My chats, laid out like a messaging app. On wide screens the chat list stays on the left and
 * the open chat on the right, each scrolling on its own. On phones only one shows at a time:
 * the list, or the open chat with a link back to it.
 */
export function ChatsSplit({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const openId = pathname.startsWith("/chats/") ? pathname.split("/")[2] : undefined;
  // Wide screens only: the list can shrink to a strip of avatars to give the open chat more room.
  const [collapsed, setCollapsed] = useState(false);
  return (
    <div className={`chats-split${openId ? " has-open-chat" : ""}${collapsed ? " is-collapsed" : ""}`}>
      <div className="screen-stack chats-list-pane">
        <section className="page-heading chats-heading">
          <div>
            <p className="eyebrow">Longer conversations</p>
            <h1>My chats</h1>
            <p className="page-subtitle">Each chat stays linked to its course request.</p>
          </div>
          <Button
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Show the chat list" : "Shrink the chat list"}
            className="chats-collapse"
            compact
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? "Show the chat list" : "Shrink the chat list"}
            type="button"
            variant="quiet"
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </Button>
        </section>
        <ChatList activeId={openId} />
      </div>
      <div className="chats-view-pane">{children}</div>
    </div>
  );
}

function ChatList({ activeId }: { activeId?: string }) {
  const { state, currentUser } = useDemo();
  const chats = useMyChats();

  if (!chats.length) {
    return (
      <div className="empty-state">
        <span className="empty-icon"><MessageCircle size={20} /></span>
        <h2>No conversations yet</h2>
        <p>Open a request and choose Talk it through when a question needs more back-and-forth.</p>
        <Link className="text-link" href="/">Browse requests</Link>
      </div>
    );
  }

  return (
    <section className="surface-list chats-list" aria-label="Your conversations">
      {chats.map((request, index) => {
        const partnerId = request.authorId === currentUser.id ? request.chatPartnerId : request.authorId;
        const partner = state.students.find((student) => student.id === partnerId);
        const course = state.courses.find((item) => item.id === request.courseId);
        const lastMessage = request.chatMessages.at(-1);
        const active = request.id === activeId;
        const unread = state.notifications.filter(
          (notification) => notification.requestId === request.id && notification.recipientId === currentUser.id && !notification.read && notification.kind === "message",
        ).length;
        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={`surface-row${unread ? " is-unread" : ""}${active ? " is-active" : ""}`}
            href={`/chats/${request.id}`}
            key={request.id}
            style={{ "--i": index } as CSSProperties}
            title={`${displayName(partner)} · ${course?.code ?? "Course"}`}
          >
            <Avatar name={displayName(partner)} photo={partner?.photo} />
            <span className="surface-row-copy">
              <span className="surface-row-top">
                <strong>{displayName(partner)}</strong>
                <time>{formatListTime(lastMessage?.createdAt ?? request.updatedAt)}</time>
              </span>
              <span className="surface-row-bottom">
                <span className="surface-row-message">
                  {lastMessage?.deleted
                  ? "Message deleted"
                  : lastMessage?.voiceDataUrl
                  ? "Voice note"
                  : lastMessage?.image && !lastMessage.body
                    ? "Photo"
                    : lastMessage?.body || "Continue the conversation"}
                </span>
                {unread ? <span className="unread-pill">{unread}</span> : null}
              </span>
              {/* Same course and topic line as Notifications, so two chats with one person stay apart. */}
              <span className="surface-row-meta">
                <span className="surface-course">{course?.code ?? "Course"}</span>
                <span aria-hidden="true">·</span>
                <span className="surface-meta-title">{request.title}</span>
              </span>
            </span>
          </Link>
        );
      })}
    </section>
  );
}

/** Wide screens only: fills the right side until a chat is picked. Phones show just the list. */
export function ChatsPlaceholder() {
  if (!useMyChats().length) return null;
  return (
    <div className="empty-state chats-placeholder">
      <span className="empty-icon"><MessageCircle size={20} /></span>
      <h2>Pick a chat</h2>
      <p>Choose a conversation on the left to continue it.</p>
    </div>
  );
}

  function formatDuration(seconds: number) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  }

export function PrivateChat({ requestId }: { requestId: string }) {
    const { state, currentUser, sendChatMessage, sendVoiceNote, reactToMessage, editChatMessage, deleteChatMessage } = useDemo();
  const [body, setBody] = useState("");
  const { handleSoundKeys, sendSound, soundNote, typingSound } = useTypingSounds();
    const [isRecording, setIsRecording] = useState(false);
    const [recordingSeconds, setRecordingSeconds] = useState(0);
    const [composerError, setComposerError] = useState("");
    const [image, setImage] = useState<ImageAttachment | null>(null);
    const [editing, setEditing] = useState<ChatMessage | null>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);
    const messagesRef = useRef<HTMLDivElement>(null);
    const chatMessages = state.requests.find((item) => item.id === requestId)?.chatMessages;
    const messageCount = chatMessages?.length ?? 0;
    const lastIsMine = chatMessages?.at(-1)?.authorId === currentUser.id;
    const shownCountRef = useRef(0);

    // Keep the newest message just above the message box, like WhatsApp: jump there when the
    // chat opens, and glide there when you send a message. A message that arrives while you are
    // reading further up leaves your place alone, so the view stays still.
    useEffect(() => {
      const list = messagesRef.current;
      if (!list) return;
      const firstShow = shownCountRef.current === 0;
      shownCountRef.current = messageCount;
      const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 160;
      if (!firstShow && !lastIsMine && !nearBottom) return;
      list.scrollTo({ top: list.scrollHeight, behavior: firstShow ? "auto" : "smooth" });
    }, [messageCount, lastIsMine]);
    const recorderRef = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const shouldSendRecordingRef = useRef(true);
    const recordingStartedAtRef = useRef(0);


    useEffect(() => {
      if (!isRecording) return;
      const timerId = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - recordingStartedAtRef.current) / 1000);
        setRecordingSeconds(elapsed);
        if (elapsed >= 60) {
          shouldSendRecordingRef.current = true;
          if (recorderRef.current?.state === "recording") recorderRef.current.stop();
          setIsRecording(false);
        }
      }, 250);
      return () => window.clearInterval(timerId);
    }, [isRecording]);

    useEffect(() => () => {
      if (recorderRef.current?.state === "recording") {
        shouldSendRecordingRef.current = false;
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
    }, []);

  const request = state.requests.find((item) => item.id === requestId);

  if (!request || !request.chatPartnerId) {
    return (
      <div className="empty-state">
        <h1>Chat unavailable</h1>
        <p>Open the request thread to talk it through with its asker or helper.</p>
        <Link className="text-link" href="/">Back to Requests</Link>
      </div>
    );
  }

  const isAuthor = request.authorId === currentUser.id;
  const canAccess = isAuthor || request.chatPartnerId === currentUser.id;
  const partnerId = isAuthor ? request.chatPartnerId : request.authorId;
  const partner = state.students.find((student) => student.id === partnerId);
  const course = state.courses.find((item) => item.id === request.courseId);

  if (!canAccess) {
    return (
      <div className="empty-state">
        <h1>Chat unavailable</h1>
        <p>Only the asker and the chosen helper can join this conversation.</p>
        <Link className="text-link" href="/">Back to Requests</Link>
      </div>
    );
  }

  function startEditing(message: ChatMessage) {
    setEditing(message);
    setBody(message.body);
    setImage(null);
    window.requestAnimationFrame(() => document.getElementById("chat-message")?.focus());
  }

  function stopEditing() {
    setEditing(null);
    setBody("");
  }

  function submitMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editing) {
      if (body.trim()) editChatMessage(requestId, editing.id, body);
      stopEditing();
      return;
    }
    if (body.trim().length < 1 && !image) return;
    sendSound();
    sendChatMessage(requestId, body, image ?? undefined);
    setBody("");
    setImage(null);
  }

  function pickImage(file: File | undefined) {
    if (!file) return;
    readImageFile(file).then(
      (picked) => {
        setImage(picked);
        setComposerError("");
      },
      (problem: Error) => setComposerError(problem.message),
    );
  }

    async function startRecording() {
      setComposerError("");
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        setComposerError("Voice recording is not supported in this browser.");
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const supportedTypes = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
        const mimeType = supportedTypes.find((type) => MediaRecorder.isTypeSupported(type));
        const recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);

        streamRef.current = stream;
        recorderRef.current = recorder;
        chunksRef.current = [];
        shouldSendRecordingRef.current = true;
        recordingStartedAtRef.current = Date.now();
        setRecordingSeconds(0);
        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) chunksRef.current.push(event.data);
        };
        recorder.onstop = () => {
          stream.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
          setIsRecording(false);
          if (!shouldSendRecordingRef.current) return;

          const recording = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
          if (recording.size > 5 * 1024 * 1024) {
            setComposerError("Voice notes must be under 5 MB.");
            return;
          }

          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result !== "string") return;
            const duration = Math.max(1, Math.round((Date.now() - recordingStartedAtRef.current) / 1000));
            sendVoiceNote(requestId, reader.result, recording.type, Math.min(duration, 60));
          };
          reader.onerror = () => setComposerError("The voice note could not be read.");
          reader.readAsDataURL(recording);
        };
        recorder.start();
        setIsRecording(true);
      } catch {
        setComposerError("Allow microphone access to record a voice note.");
      }
    }

    function stopRecording(send: boolean) {
      shouldSendRecordingRef.current = send;
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      setIsRecording(false);
    }


  return (
    <div className="screen-stack chat-screen">
      <Link className="back-link chat-back" href="/chats">
        <ArrowLeft size={16} /> My chats
      </Link>
      <section className="conversation-panel">
        <header className="conversation-header">
          <Avatar name={displayName(partner)} photo={partner?.photo} />
          <div className="conversation-person">
            <h1>{displayName(partner)}</h1>
            <p>{course?.code} · Conversation</p>
          </div>
          <Link className="button button-quiet button-compact" href={`/requests/${request.id}`}>View request</Link>
        </header>
        <div className="linked-request-note">
          <LockKeyhole size={14} />
          <span>Only you and {partner ? displayName(partner) : "this student"} can see this chat.</span>
        </div>
        <div className="conversation-messages" aria-live="polite" ref={messagesRef}>
          {request.chatMessages.length ? request.chatMessages.map((item, index, messages) => {
            const ownMessage = item.authorId === currentUser.id;
            const author = state.students.find((student) => student.id === item.authorId);
            // WhatsApp-style grouping: back-to-back messages from one person, at most 5 minutes apart,
            // stack tightly, with the name once at the top and the avatar and time once at the bottom.
            const sameDay = (other?: ChatMessage) => !!other && new Date(other.createdAt).toDateString() === new Date(item.createdAt).toDateString();
            const close = (other?: ChatMessage) => !!other && Math.abs(new Date(other.createdAt).getTime() - new Date(item.createdAt).getTime()) <= 5 * 60 * 1000;
            const joins = (other?: ChatMessage) => !!other && sameDay(other) && close(other) && other.authorId === item.authorId;
            const previous = messages[index - 1];
            const startsGroup = !joins(previous);
            const endsGroup = !joins(messages[index + 1]);
            const dayLabel = sameDay(previous) ? null : (
              <p className="chat-day" key={`day-${item.id}`}>{formatDayLabel(item.createdAt)}</p>
            );
            // The time sits under the bubble, once per group (under its last message).
            // An edited message still says "Edited" under itself.
            const clock = endsGroup || item.edited ? (
              <time className="card-time" dateTime={item.createdAt}>
                {[item.edited ? "Edited" : "", endsGroup ? formatClockTime(item.createdAt) : ""].filter(Boolean).join(" · ")}
              </time>
            ) : null;
            return [dayLabel, (
              <div className={`message-line${ownMessage ? " is-own" : ""}${startsGroup ? "" : " is-grouped"}`} key={item.id}>
                {!ownMessage ? (endsGroup ? <Avatar name={displayName(author)} photo={author?.photo} size="tiny" /> : <span className="avatar-spacer" />) : null}
                <div className="message-stack">
                  {!ownMessage && startsGroup ? <span className="message-author">{displayName(author)}</span> : null}
                  {item.deleted ? (
                    <p className="message-bubble is-deleted">
                      <Ban size={13} /> {ownMessage ? "You deleted this message" : "This message was deleted"}
                    </p>
                  ) : (
                    <div className="message-body">
                      {/* Reactions sit just under the bubble, above the time. */}
                      <div className="message-bubble-wrap">
                        {item.voiceDataUrl ? (
                          <div className="voice-note-bubble">
                            <span>Voice note · {formatDuration(item.voiceDurationSeconds ?? 0)}</span>
                            <audio aria-label={`Voice note from ${ownMessage ? "you" : displayName(author)}`} controls preload="metadata" src={item.voiceDataUrl} />
                          </div>
                        ) : item.image ? (
                          <div className="message-bubble has-image">
                            <Image alt={item.image.name} className="message-image" height={240} src={item.image.dataUrl} unoptimized width={320} />
                            {item.body ? <p><RichText text={item.body} /></p> : null}
                          </div>
                        ) : <p className="message-bubble"><RichText text={item.body} /></p>}
                        <ReactionChips
                          className="message-reactions"
                          currentUserId={currentUser.id}
                          onToggle={(emoji) => reactToMessage(requestId, item.id, emoji)}
                          reactions={item.reactions}
                        />
                      </div>
                      <ReactionPicker
                        align={ownMessage ? "end" : "start"}
                        mine={item.reactions?.[currentUser.id]}
                        onPick={(emoji) => reactToMessage(requestId, item.id, emoji)}
                      />
                      {ownMessage ? (
                        <MessageMenu
                          canEdit={!item.voiceDataUrl && !!item.body}
                          onDelete={() => {
                            deleteChatMessage(requestId, item.id);
                            if (editing?.id === item.id) stopEditing();
                          }}
                          onEdit={() => startEditing(item)}
                        />
                      ) : null}
                    </div>
                  )}
                  {clock}
                </div>
              </div>
            )];
          }) : (
            <div className="conversation-empty">
              <MessageCircle size={20} />
              <p>Start with the part of the question you want to work through.</p>
            </div>
          )}
        </div>
        {editing ? (
          <div className="chat-editing" role="status">
            <Pencil size={14} />
            <span className="chat-editing-copy">
              <strong>Editing message</strong>
              <span>{editing.body}</span>
            </span>
            <Button aria-label="Cancel editing" className="attachment-remove" onClick={stopEditing} title="Cancel editing" type="button" variant="text">
              <X size={15} />
            </Button>
          </div>
        ) : null}
        {image ? (
          <div className="ask-attachment-preview chat-attachment-preview">
            <Image alt={`Preview of ${image.name}`} className="attachment-image" height={60} src={image.dataUrl} unoptimized width={80} />
            <span className="attachment-name">{image.name}</span>
            <Button aria-label="Remove image" className="attachment-remove" onClick={() => setImage(null)} title="Remove image" type="button" variant="text">
              <X size={15} />
            </Button>
          </div>
        ) : null}
        <form className="message-composer" onSubmit={submitMessage}>
          <label className="sr-only" htmlFor="chat-message">Write a message</label>
            {isRecording ? (
              <div className="voice-recording" role="status">
                <span className="recording-indicator" />
                <span className="recording-time">Recording {formatDuration(recordingSeconds)}</span>
                <Button variant="quiet" onClick={() => stopRecording(false)} type="button">Cancel</Button>
                <SendButton label="Send voice note" onClick={() => stopRecording(true)} type="button" />
              </div>
            ) : (
              <>
                <Textarea
                  id="chat-message"
                  maxLength={1000}
                  onChange={(event) => setBody(event.target.value)}
                  onKeyDown={(event) => {
                    if (handleSoundKeys(event)) return;
                    if (event.key === "Escape" && editing) {
                      event.preventDefault();
                      stopEditing();
                      return;
                    }
                    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                      event.preventDefault();
                      event.currentTarget.form?.requestSubmit();
                      return;
                    }
                    typingSound(event);
                  }}
                  placeholder="Write a message…"
                  required={!image}
                  value={body}
                />
                {/* Emoji, image and voice sit close together as one group. */}
                <span className="composer-tools">
                  <input
                    accept="image/*"
                    className="sr-only"
                    onChange={(event) => {
                      pickImage(event.target.files?.[0]);
                      event.target.value = "";
                    }}
                    ref={imageInputRef}
                    tabIndex={-1}
                    type="file"
                  />
                  <EmojiInsert onChange={setBody} value={body} />
                  <Button compact variant="quiet" onClick={() => imageInputRef.current?.click()} type="button" aria-label="Attach an image" title="Attach an image">
                    <Paperclip size={18} />
                  </Button>
                  <Button compact variant="quiet" onClick={startRecording} type="button" aria-label="Record a voice note" title="Record a voice note">
                    <Mic size={18} />
                  </Button>
                </span>
                <SendButton disabled={!body.trim() && !image} label={editing ? "Save edit" : "Send message"} />
              </>
            )}
        </form>
          {composerError ? <p className="form-error" role="alert">{composerError}</p> : null}
          <p className="composer-hint sound-note" role="status">{soundNote || "Alt+T typing sound · Alt+S send sound"}</p>
      </section>

    </div>
  );
}
