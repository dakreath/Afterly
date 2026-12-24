"use client";

import Link from "next/link";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowLeft, Check, ImagePlus } from "lucide-react";
import { useDemo } from "@/components/demo-provider";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { anonymousName, displayName } from "@/lib/names";
import { readImageFile } from "@/lib/read-image";
import type { NameDisplay } from "@/lib/types";

const nameChoices: { value: NameDisplay; label: string }[] = [
  { value: "full", label: "Full name" },
  { value: "first", label: "First name" },
  { value: "nickname", label: "Nickname" },
  { value: "anonymous", label: "Anonymous" },
];

/** Crops a photo to a centered square and shrinks it to 256px, so avatars stay light. */
function squarePhoto(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => {
      const side = Math.min(image.width, image.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      canvas.getContext("2d")?.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 256, 256);
      resolve(canvas.toDataURL("image/jpeg", 0.86));
    };
    image.onerror = () => reject(new Error("The image could not be read."));
    image.src = dataUrl;
  });
}

/** Your profile: photo, full name, nickname, and how your name appears to classmates. */
export function ProfileForm() {
  const { state, currentUser, updateProfile } = useDemo();
  const [name, setName] = useState(currentUser.name);
  const [nickname, setNickname] = useState(currentUser.nickname ?? "");
  const [showNameAs, setShowNameAs] = useState<NameDisplay>(currentUser.showNameAs ?? "full");
  const [photo, setPhoto] = useState(currentUser.photo);
  const [helpCourseIds, setHelpCourseIds] = useState(currentUser.helpCourseIds ?? []);
  const [photoError, setPhotoError] = useState("");
  const [saved, setSaved] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const draft = { name: name.trim() || currentUser.name, nickname, showNameAs };
  const shownAs = displayName(draft);

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || (showNameAs === "nickname" && !nickname.trim())) return;
    updateProfile({ name, nickname, showNameAs, photo, helpCourseIds });
    setSaved(true);
  }

  async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      setPhoto(await squarePhoto((await readImageFile(file)).dataUrl));
      setPhotoError("");
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "The image could not be read.");
    }
  }

  function removePhoto() {
    setPhoto(undefined);
    setSaved(false);
  }

  return (
    <div className="screen-stack narrow-screen">
      <Link className="back-link" href="/">
        <ArrowLeft size={16} /> Requests
      </Link>
      <section className="page-heading compact-heading">
        <h1>Profile</h1>
      </section>

      <form className="profile-card" onChange={() => setSaved(false)} onSubmit={save}>
        <div className="profile-preview">
          <Avatar name={shownAs} photo={photo} size="large" />
          <span>
            <span className="profile-preview-label">Classmates see you as</span>
            <strong>{shownAs}</strong>
          </span>
        </div>

        <span className="form-label">Photo (optional)</span>
        <div className="profile-photo-row">
          <input accept="image/*" className="sr-only" onChange={choosePhoto} ref={photoInputRef} tabIndex={-1} type="file" />
          <Button onClick={() => photoInputRef.current?.click()} type="button" variant="secondary">
            <ImagePlus size={16} /> {photo ? "Change photo" : "Add photo"}
          </Button>
          {photo ? (
            <Button onClick={removePhoto} type="button" variant="quiet">Remove</Button>
          ) : null}
          {photoError ? (
            <span className="inline-note" role="alert">{photoError}</span>
          ) : photo && shownAs === anonymousName ? (
            <span className="profile-photo-note">Hidden while you show as Anonymous.</span>
          ) : null}
        </div>

        <label className="form-label" htmlFor="profile-name">Full name</label>
        <Input autoComplete="name" id="profile-name" onChange={(event) => setName(event.target.value)} required value={name} />

        <label className="form-label" htmlFor="profile-nickname">Nickname (optional)</label>
        <Input id="profile-nickname" maxLength={30} onChange={(event) => setNickname(event.target.value)} value={nickname} />

        <fieldset className="profile-choices">
          <legend className="form-label">Show my name as</legend>
          {nameChoices.map((choice) => {
            const unavailable = choice.value === "nickname" && !nickname.trim();
            return (
              <label className={`profile-choice${showNameAs === choice.value ? " is-selected" : ""}${unavailable ? " is-unavailable" : ""}`} key={choice.value}>
                <input
                  checked={showNameAs === choice.value}
                  disabled={unavailable}
                  name="show-name-as"
                  onChange={() => setShowNameAs(choice.value)}
                  type="radio"
                  value={choice.value}
                />
                <span>{choice.label}</span>
                <span className="profile-choice-example">
                  {unavailable ? "Add a nickname first" : displayName(draft, choice.value)}
                </span>
              </label>
            );
          })}
        </fieldset>

        {/* Opting in lists you on Students under these courses, unless you show as Anonymous. */}
        <fieldset className="profile-choices">
          <legend className="form-label">Courses I can help with (optional)</legend>
          {state.courses.map((course) => {
            const checked = helpCourseIds.includes(course.id);
            return (
              <label className={`profile-choice${checked ? " is-selected" : ""}`} key={course.id}>
                <input
                  checked={checked}
                  onChange={() => setHelpCourseIds(checked ? helpCourseIds.filter((id) => id !== course.id) : [...helpCourseIds, course.id])}
                  type="checkbox"
                />
                <span>{course.code}</span>
                <span className="profile-choice-example">{course.title}</span>
              </label>
            );
          })}
        </fieldset>
        <p className="composer-hint">
          {showNameAs === "anonymous" ? "You are not listed on Students while you show as Anonymous." : "Students lists you under these courses, so classmates know who can help."}
        </p>

        <div className="profile-actions">
          <span aria-live="polite" className="composer-hint">{saved ? <><Check size={13} /> Saved</> : null}</span>
          <Button disabled={!name.trim()} type="submit">Save</Button>
        </div>
      </form>
    </div>
  );
}
