"use client";

import { useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { SendButton } from "@/components/ui/send-button";
import { Textarea } from "@/components/ui/textarea";
import { useTypingSounds } from "@/components/ui/use-typing-sounds";

const moods = [
  { value: 1, face: "☹️", label: "Poor" },
  { value: 2, face: "😐", label: "Fair" },
  { value: 3, face: "🙂", label: "Good" },
  { value: 4, face: "😁", label: "Excellent" },
];

export function FeedbackForm() {
  const [feedback, setFeedback] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  const [sent, setSent] = useState(false);
  const { handleSoundKeys, sendSound, soundNote, typingSound } = useTypingSounds();
  const ready = mood !== null || feedback.trim().length >= 4;

  function submitFeedback(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready) return;
    sendSound();
    setSent(true);
    setFeedback("");
    setMood(null);
  }

  return (
    <div className="screen-stack mx-auto w-full max-w-[760px]">

      {sent ? (
        <div className="empty-state">
          <span className="empty-icon"><Check size={20} /></span>
          <h2>Thanks for the feedback</h2>
          <p>It helps shape Afterly for every student.</p>
          <button className="text-link" onClick={() => setSent(false)} type="button">Send more</button>
        </div>
      ) : (
        <section className="feedback-panel mx-auto grid w-full max-w-[680px] gap-7 rounded-[28px] border border-[var(--line-strong)] bg-[linear-gradient(145deg,#17251f,#141b1e)] px-5 py-7 shadow-[0_24px_64px_rgba(0,0,0,0.24)] sm:gap-8 sm:px-10 sm:py-10">
          <header className="grid justify-items-center gap-2 text-center">
            <h1 className="feedback-title">We&apos;d love to hear from you!</h1>
            <p className="feedback-question">How is your experience with Afterly?</p>
          </header>

          <div aria-label="Choose your experience rating" className="flex justify-center gap-3 sm:gap-5" role="group">
            {moods.map((item) => (
              <button
                aria-pressed={mood === item.value}
                className={`feedback-mood-option${mood === item.value ? " is-selected" : ""}`}
                key={item.value}
                onClick={() => setMood(item.value)}
                type="button"
              >
                <span aria-hidden="true" className="feedback-mood grid aspect-square place-items-center border transition duration-150">
                  {item.face}
                </span>
                <span className="feedback-mood-label">{item.label}</span>
              </button>
            ))}
          </div>

          <form className="grid gap-5" onSubmit={submitFeedback}>
            <div className="feedback-message-frame relative rounded-[24px] bg-[#28312f] px-5 py-4 sm:px-7 sm:py-6">
              <label className="sr-only" htmlFor="feedback-text">Feedback message</label>
            <Textarea
              className="feedback-message w-full resize-none text-[17px] leading-relaxed placeholder:text-[#9a9ab0]"
              id="feedback-text"
              maxLength={1000}
              onChange={(event) => {
                setFeedback(event.target.value);
                const textarea = event.currentTarget;
                textarea.style.height = "auto";
                textarea.style.height = `${Math.min(textarea.scrollHeight, 320)}px`;
              }}
              onKeyDown={(event) => {
                if (!handleSoundKeys(event)) typingSound(event);
              }}
              placeholder="Drop your message here"
              value={feedback}
            />
            </div>
            <div className="grid gap-3">
              <div className="flex items-center justify-between gap-4 px-1 text-[12px] text-[var(--muted)]">
                <span aria-live="polite">{soundNote || "Demo · not sent anywhere yet"}</span>
                <span className="flex items-center gap-3">
                  {feedback.length}/1000
                  <SendButton disabled={!ready} label="Send feedback" />
                </span>
              </div>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
