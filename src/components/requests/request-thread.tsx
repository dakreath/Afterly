"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Ban, Check, Code, MessageCircle, MessageSquareText, Paperclip, X } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { displayName } from "@/lib/names";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { EmojiInsert } from "@/components/ui/emoji-insert";
import { MessageMenu } from "@/components/ui/message-menu";
import { ReactionChips, ReactionPicker } from "@/components/ui/reactions";
import { RichText } from "@/components/ui/rich-text";
import { SendButton } from "@/components/ui/send-button";
import { useTypingSounds } from "@/components/ui/use-typing-sounds";
import { replyCount } from "@/lib/replies";
import { readImageFile } from "@/lib/read-image";
import type { ImageAttachment, PublicReply } from "@/lib/types";

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}


/** Replies on a request take only love, thanks and a handshake. */
const replyEmojis = ["❤️", "🙏", "🤝"];
export function RequestThread({ requestId }: { requestId: string }) {
  const router = useRouter();
  const { state, currentUser, addReply, reactToReply, editReply, deleteReply, startPrivateChat, resolveRequest, acceptReply } = useDemo();
  const { handleSoundKeys, sendSound, soundNote, typingSound } = useTypingSounds();
  const [reply, setReply] = useState("");
  const [replyImage, setReplyImage] = useState<ImageAttachment | null>(null);
  const [replyImageError, setReplyImageError] = useState("");
  const replyImageInputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [replyingTo, setReplyingTo] = useState<PublicReply | null>(null);
  const [nestedReply, setNestedReply] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const request = state.requests.find((item) => item.id === requestId);

  if (!request) {
    return (
      <div className="empty-state">
        <h1>Request not found</h1>
        <p>This request may have been removed from the demo data.</p>
        <Link className="text-link" href="/">Back to Requests</Link>
      </div>
    );
  }

  const activeRequest = request;
  const chosenHelperId = activeRequest.chatPartnerId;
  const course = state.courses.find((item) => item.id === activeRequest.courseId);
  const author = state.students.find((student) => student.id === activeRequest.authorId);
  const isAuthor = currentUser.id === activeRequest.authorId;
  function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reply.trim().length < 2) return;
    sendSound();
    // The new reply appears above the reply box: scroll by the same amount so the box stays where it is on screen.
    const box = event.currentTarget;
    const topBefore = box.getBoundingClientRect().top;
    addReply(requestId, reply, undefined, replyImage ?? undefined);
    setReply("");
    setReplyImage(null);
    requestAnimationFrame(() => window.scrollBy({ top: box.getBoundingClientRect().top - topBefore, behavior: "instant" }));
  }

  async function pickReplyImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setReplyImage(await readImageFile(file));
      setReplyImageError("");
    } catch (error) {
      setReplyImageError(error instanceof Error ? error.message : "The image could not be read.");
    }
  }

  /** Wraps the selected text in `backticks` (shown as a code or math pill), or places an empty pair at the cursor. */
  function formatCode() {
    const box = document.getElementById("reply-text") as HTMLTextAreaElement | null;
    const start = box?.selectionStart ?? reply.length;
    const end = box?.selectionEnd ?? reply.length;
    const next = `${reply.slice(0, start)}\`${reply.slice(start, end)}\`${reply.slice(end)}`;
    if (next.length > 1000) return;
    setReply(next);
    requestAnimationFrame(() => {
      if (!box) return;
      box.focus();
      // Selected text stays selected inside the pill; otherwise the cursor waits between the backticks.
      box.setSelectionRange(start + 1, end + 1);
    });
  }

  function submitNestedReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!replyingTo || nestedReply.trim().length < 2) return;
    sendSound();
    addReply(requestId, nestedReply, replyingTo.id);
    setNestedReply("");
    setReplyingTo(null);
  }

  function studentName(id: string) {
    return displayName(state.students.find((person) => person.id === id));
  }

  function studentPhoto(id: string) {
    return state.students.find((person) => person.id === id)?.photo;
  }

  function renderReply(item: PublicReply, nested: boolean) {
    const name = studentName(item.authorId);
    const canContinueWithHelper =
      isAuthor &&
      activeRequest.status === "open" &&
      !activeRequest.chatPartnerId &&
      item.authorId !== activeRequest.authorId &&
      item.authorId !== currentUser.id;
    if (item.deleted) {
      return (
        <article className={`reply-item is-deleted${nested ? " is-nested" : ""}`} key={item.id}>
          <Avatar name={name} photo={studentPhoto(item.authorId)} size="small" />
          <p className="reply-deleted">
            <Ban size={13} /> {item.authorId === currentUser.id ? "You deleted this reply" : "This reply was deleted"}
          </p>
        </article>
      );
    }
    const editingThis = editingId === item.id;
    const accepted = activeRequest.acceptedReplyId === item.id;
    return (
      <article className={`reply-item${nested ? " is-nested" : ""}${item.authorId === currentUser.id ? " is-own" : ""}`} key={item.id}>
        <Avatar name={name} photo={studentPhoto(item.authorId)} size="small" />
        <div className="reply-content">
          <div className="reply-byline">
            <strong>{name}</strong>
            <time>{formatTime(item.createdAt)}{item.edited ? " · Edited" : ""}</time>
            {accepted ? <span className="course-tag accepted-tag"><Check size={12} /> Accepted answer</span> : null}
          </div>
          {editingThis ? (
            <form
              className="nested-composer reply-edit"
              onSubmit={(event) => {
                event.preventDefault();
                editReply(requestId, item.id, editText);
                setEditingId(null);
              }}
            >
              <label className="sr-only" htmlFor={`edit-${item.id}`}>Edit your reply</label>
              <textarea
                autoFocus
                id={`edit-${item.id}`}
                maxLength={1000}
                onChange={(event) => {
                  setEditText(event.target.value);
                  event.target.style.height = "auto";
                  event.target.style.height = `${event.target.scrollHeight}px`;
                }}
                onFocus={(event) => {
                  event.target.style.height = `${event.target.scrollHeight}px`;
                  event.target.setSelectionRange(event.target.value.length, event.target.value.length);
                }}
                onKeyDown={(event) => {
                  if (handleSoundKeys(event)) return;
                  if (event.key === "Escape") {
                    event.preventDefault();
                    setEditingId(null);
                  } else if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  } else typingSound(event);
                }}
                rows={1}
                value={editText}
              />
              <div className="nested-composer-bar">
                <span aria-live="polite" className="composer-hint">{soundNote || <><kbd>Enter</kbd> to save · <kbd>Esc</kbd> to cancel</>}</span>
                <span className="reply-edit-buttons">
                  <Button onClick={() => setEditingId(null)} type="button" variant="quiet">Cancel</Button>
                  <Button disabled={editText.trim().length < 2} type="submit">Save</Button>
                </span>
              </div>
            </form>
          ) : (
            <p><RichText text={item.body} /></p>
          )}
          {item.image && !editingThis ? (
            <Image
              alt={item.image.name}
              className="reply-image"
              height={360}
              src={item.image.dataUrl}
              unoptimized
              width={480}
            />
          ) : null}
          <div className="reply-actions">
            <ReactionChips
              className="reply-reactions"
              currentUserId={currentUser.id}
              onToggle={(emoji) => reactToReply(requestId, item.id, emoji)}
              reactions={item.reactions}
            />
            {request?.status === "open" ? (
              <Button
                className="reply-action"
                onClick={() => {
                  setReplyingTo(item);
                  setNestedReply("");
                }}
                type="button"
                variant="text"
              >
                Reply
              </Button>
            ) : null}
            {canContinueWithHelper ? (
              <Button
                className="reply-action"
                onClick={() => openPrivateChat(item.authorId)}
                type="button"
                variant="text"
              >
                Talk it through
              </Button>
            ) : null}
            {/* Only the asker picks the accepted answer, from other students' replies. */}
            {isAuthor && item.authorId !== currentUser.id ? (
              <Button
                className="reply-action"
                onClick={() => acceptReply(requestId, accepted ? undefined : item.id)}
                type="button"
                variant="text"
              >
                {accepted ? "Undo helpful" : "Mark as helpful"}
              </Button>
            ) : null}
            <ReactionPicker emojis={replyEmojis} mine={item.reactions?.[currentUser.id]} onPick={(emoji) => reactToReply(requestId, item.id, emoji)} />
            {item.authorId === currentUser.id ? (
              <MessageMenu
                align="start"
                canEdit
                onDelete={() => {
                  deleteReply(requestId, item.id);
                  if (editingThis) setEditingId(null);
                }}
                onEdit={() => {
                  setEditingId(item.id);
                  setEditText(item.body);
                }}
              />
            ) : null}
          </div>
        </div>
      </article>
    );
  }

  /**
   * One reply and, under it, every answer to it, like a discussion board: each answer is indented
   * and joined to its parent by a thin curved line. Past four levels the indent stops growing.
   */
  function renderThread(item: PublicReply, depth: number): ReactNode {
    const children = activeRequest.replies.filter((child) => child.parentId === item.id);
    const composerOpen = replyingTo?.id === item.id;
    return (
      <div className={depth ? "reply-thread is-branch" : "reply-thread reply-group"} key={item.id}>
        {renderReply(item, depth > 0)}
        {children.length || composerOpen ? (
          <div className={`reply-children${depth >= 3 ? " is-flat" : ""}`}>
            {children.map((child) => renderThread(child, depth + 1))}
            {composerOpen && replyingTo ? (
              <div className="reply-thread is-branch">
                <form className="comment-composer" onSubmit={submitNestedReply}>
                  <div className="comment-composer-quote">
                    <strong>{studentName(replyingTo.authorId)}</strong>
                    <span><RichText text={replyingTo.body} /></span>
                    <Button
                      aria-label="Cancel reply"
                      className="reply-quote-close"
                      onClick={() => setReplyingTo(null)}
                      type="button"
                      variant="text"
                    >
                      <X size={13} />
                    </Button>
                  </div>
                  <div className="comment-composer-field">
                    <label className="sr-only" htmlFor={`reply-to-${replyingTo.id}`}>
                      Reply to {studentName(replyingTo.authorId)}
                    </label>
                    <textarea
                      autoFocus
                      id={`reply-to-${replyingTo.id}`}
                      maxLength={1000}
                      onChange={(event) => {
                        setNestedReply(event.target.value);
                        // Grow with the text, up to the CSS max-height.
                        event.target.style.height = "auto";
                        event.target.style.height = `${event.target.scrollHeight}px`;
                      }}
                      onKeyDown={(event) => {
                        if (handleSoundKeys(event)) return;
                        if (event.key === "Escape") {
                          event.preventDefault();
                          setReplyingTo(null);
                        } else if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          event.currentTarget.form?.requestSubmit();
                        } else typingSound(event);
                      }}
                      placeholder="Write a reply…"
                      rows={1}
                      title="Enter to send · Shift+Enter for a new line · Esc to cancel"
                      value={nestedReply}
                    />
                    <EmojiInsert onChange={setNestedReply} value={nestedReply} />
                    <SendButton disabled={nestedReply.trim().length < 2} label="Send reply" />
                  </div>
                </form>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  function openPrivateChat(helperId: string) {
    if (!isAuthor || !startPrivateChat(requestId, helperId)) {
      setMessage("Choose a helper's reply to continue the conversation.");
      return;
    }
    router.push(`/chats/${requestId}`);
  }

  return (
    <div className="screen-stack thread-screen">
      <Link className="back-link" href="/">
        <ArrowLeft size={16} /> Requests
      </Link>
      <article className="thread-panel">
        <header className="thread-header">
          <div className="request-labels">
            <span className="course-tag">{course?.code ?? "Course"}</span>
            <span className={`status-label${request.status === "resolved" ? " is-resolved" : ""}`}>
              {request.status === "resolved" ? "Resolved" : "Open"}
            </span>
          </div>
          <h1>{request.title}</h1>
          {request.body ? <p className="thread-body"><RichText text={request.body} /></p> : null}
          {request.attachment ? (
            <Image
              alt={`Image attached to ${request.title}`}
              className="thread-attachment-image"
              height={600}
              src={request.attachment.dataUrl}
              unoptimized
              width={900}
            />
          ) : null}
          <div className="thread-author-line">
            <Avatar name={displayName(author)} photo={author?.photo} size="small" />
            <span>{displayName(author)}</span>
            <span className="meta-divider" />
            <time>{formatTime(request.createdAt)}</time>
          </div>
        </header>

        <div className="thread-actions">
          {isAuthor && chosenHelperId ? (
            <Button
              variant="secondary"
              onClick={() => openPrivateChat(chosenHelperId)}
              type="button"
            >
              <MessageCircle size={15} /> Continue the conversation
            </Button>
          ) : null}
          {isAuthor && request.status === "open" ? (
            <Button
              variant="quiet"
              onClick={() => resolveRequest(requestId)}
              type="button"
            >
              <Check size={16} /> Mark resolved
            </Button>
          ) : null}
        </div>
        {message ? <p className="inline-note" role="status">{message}</p> : null}

        <section className="replies-section" aria-labelledby="replies-heading">
          <div className="section-heading-row">
            <h2 id="replies-heading">Replies</h2>
            <span className="section-count">{replyCount(request.replies)}</span>
          </div>
          {request.replies.length ? (
            <div className="reply-list">
              {request.replies.filter((item) => !item.parentId).map((item) => renderThread(item, 0))}
            </div>
          ) : (
            <div className="thread-empty">
              <MessageSquareText size={18} />
              <span>
                {isAuthor
                  ? "Classmates can see your question. Replies will show up here."
                  : request.status === "open"
                    ? "No replies yet. Be the first to help."
                    : "No replies yet."}
              </span>
            </div>
          )}
        </section>

        {request.status === "open" ? (
          <form className="reply-composer" onSubmit={submitReply}>
            <label className="sr-only" htmlFor="reply-text">Write a public reply</label>
            <textarea
              id="reply-text"
              maxLength={1000}
              onChange={(event) => setReply(event.target.value)}
              onKeyDown={(event) => {
                if (!handleSoundKeys(event)) typingSound(event);
              }}
              placeholder="Share a helpful explanation…"
              required
              value={reply}
            />
            {replyImage ? (
              <div className="ask-attachment-preview">
                <Image alt={`Preview of ${replyImage.name}`} className="attachment-image" height={60} src={replyImage.dataUrl} unoptimized width={80} />
                <span className="attachment-name">{replyImage.name}</span>
                <Button aria-label="Remove image" className="attachment-remove" onClick={() => setReplyImage(null)} title="Remove image" type="button" variant="text">
                  <X size={15} />
                </Button>
              </div>
            ) : null}
            {replyImageError ? <p className="form-error" role="alert">{replyImageError}</p> : null}
            <div className="composer-footer">
              {/* The sound keys live here, under the text, instead of in the placeholder. */}
              <span aria-live="polite" className="composer-hint">{soundNote || "Alt+T typing sound · Alt+S send sound"}</span>
              <span className="composer-send">
                <input accept="image/*" className="sr-only" onChange={pickReplyImage} ref={replyImageInputRef} tabIndex={-1} type="file" />
                <Button aria-label="Add an image, such as handwritten notes" compact onClick={() => replyImageInputRef.current?.click()} title="Add an image (handwritten notes)" type="button" variant="quiet">
                  <Paperclip size={18} />
                </Button>
                <Button aria-label="Format as code or math" compact onClick={formatCode} title="Code or math: wraps the selection in `backticks`" type="button" variant="quiet">
                  <Code size={18} />
                </Button>
                <EmojiInsert onChange={setReply} value={reply} />
                <SendButton disabled={reply.trim().length < 2} label="Post reply" />
              </span>
            </div>
          </form>
        ) : (
          <p className="resolved-note">
            <Check size={15} />
            {isAuthor
              ? "You marked this resolved. React to the replies that got you there."
              : "The asker marked this request resolved."}
          </p>
        )}
      </article>
    </div>
  );
}