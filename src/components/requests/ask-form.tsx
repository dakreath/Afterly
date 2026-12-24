"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowLeft, Paperclip, X } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { Button } from "@/components/ui/button";
import { CoursePicker } from "@/components/ui/course-picker";
import { EmojiInsert } from "@/components/ui/emoji-insert";
import { SendButton } from "@/components/ui/send-button";
import { Textarea } from "@/components/ui/textarea";
import { useTypingSounds } from "@/components/ui/use-typing-sounds";
import { readImageFile } from "@/lib/read-image";
import type { ImageAttachment } from "@/lib/types";

export function AskForm() {
  const router = useRouter();
  const { state, addRequest } = useDemo();
  // "Ask for help" on Students opens Ask with that course already chosen (?course=…).
  const courseFromLink = useSearchParams().get("course");
  const [courseId, setCourseId] = useState(() => state.courses.find((course) => course.id === courseFromLink)?.id ?? "");
  const [question, setQuestion] = useState("");
  const [attachment, setAttachment] = useState<ImageAttachment | null>(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { handleSoundKeys, sendSound, soundNote, typingSound } = useTypingSounds();

  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    readImageFile(file).then(
      (image) => {
        setAttachment(image);
        setError("");
      },
      (problem: Error) => setError(problem.message),
    );
  }

  function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!courseId || question.trim().length < 12) {
      setError("Choose a course and write at least 12 characters.");
      return;
    }
    sendSound();
    const requestId = addRequest(courseId, question, attachment ?? undefined);
    router.push(`/requests/${requestId}`);
  }

  return (
    <div className="screen-stack narrow-screen">
      <Link className="back-link" href="/">
        <ArrowLeft size={16} /> Requests
      </Link>
      <section className="page-heading compact-heading">
        <div>
          <h1>Ask for help</h1>
        </div>
      </section>

      <form className="ask-composer" onSubmit={submitRequest}>
        <label className="sr-only" htmlFor="question-text">Question</label>
        <Textarea
          className="ask-composer-text"
          id="question-text"
          maxLength={1200}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (!handleSoundKeys(event)) typingSound(event);
          }}
          placeholder="Type your question…"
          required
          value={question}
        />
        <input
          accept="image/*"
          className="sr-only"
          onChange={selectImage}
          ref={fileInputRef}
          type="file"
        />
        {attachment ? (
          <div className="ask-attachment-preview">
            <Image
              alt={`Preview of ${attachment.name}`}
              className="attachment-image"
              height={120}
              src={attachment.dataUrl}
              unoptimized
              width={160}
            />
            <span className="attachment-name">{attachment.name}</span>
            <Button
              aria-label="Remove attached image"
              variant="text"
              className="attachment-remove"
              title="Remove image"
              onClick={() => setAttachment(null)}
              type="button"
            >
              <X size={15} />
            </Button>
          </div>
        ) : null}
        <div className="ask-composer-footer">
          <div className="ask-composer-tools">
            <label className="sr-only" htmlFor="course-select">Course</label>
            <CoursePicker
              className="ask-course-picker"
              courses={state.courses}
              id="course-select"
              onValueChange={setCourseId}
              placeholder="Search course name or code"
              required
              value={courseId}
            />
            <Button
              aria-label="Add an optional image"
              className="ask-attach-button"
              onClick={() => fileInputRef.current?.click()}
              title="Add image"
              type="button"
              variant="text"
            >
              <Paperclip size={19} />
            </Button>
            <EmojiInsert className="ask-attach-button" compact={false} iconSize={19} onChange={setQuestion} value={question} variant="text" />
          </div>
          <SendButton disabled={!courseId || question.trim().length < 12} label="Post question" />
        </div>
      </form>
      <div className="ask-form-feedback">
        {/* A sound switch shows here for a moment, in the same small muted text. */}
        <span aria-live="polite">{soundNote || "Please don't ask for answers to graded work."}</span>
        <span>Alt+T typing sound · Alt+S send sound · {question.length}/1200</span>
      </div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </div>
  );
}