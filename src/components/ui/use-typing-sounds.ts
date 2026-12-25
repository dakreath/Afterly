"use client";

import { useEffect, useState, type KeyboardEvent } from "react";

// One audio player for the whole tab, so the send chime keeps playing after the page changes.
let sharedAudio: AudioContext | null = null;

const soundsKey = "afterly-chat-sounds";
type TypingSounds = { typing: boolean; send: boolean };

/** Sound choices are remembered on this device; both are on until turned off. */
function readSounds(): TypingSounds {
  try {
    if (typeof window !== "undefined") {
      const saved = JSON.parse(window.localStorage.getItem(soundsKey) ?? "null");
      if (saved) return { typing: saved.typing !== false, send: saved.send !== false };
    }
  } catch {
    // Fall back to both sounds on.
  }
  return { typing: true, send: true };
}

function getAudio() {
  const AudioContextClass = window.AudioContext;
  if (!AudioContextClass) return null;
  const audio = sharedAudio ?? new AudioContextClass();
  sharedAudio = audio;
  if (audio.state === "suspended") void audio.resume();
  return audio;
}

/**
 * A notification coming in: a soft water-drop "plip" (a gentle tone that slides quickly up),
 * then a smaller, higher drop. Follows the Alt+S switch, read fresh so any page's choice applies.
 */
export function playIncomingSound() {
  if (typeof window === "undefined" || !readSounds().send) return;
  try {
    const audio = getAudio();
    if (!audio) return;
    const now = audio.currentTime;
    [[0, 520, 1250, 0.05], [0.12, 760, 1700, 0.028]].forEach(([delay, from, to, loudness]) => {
      const at = now + delay;
      const drop = audio.createOscillator();
      const volume = audio.createGain();
      drop.type = "sine";
      drop.frequency.setValueAtTime(from, at);
      drop.frequency.exponentialRampToValueAtTime(to, at + 0.07);
      volume.gain.setValueAtTime(0.0001, at);
      volume.gain.exponentialRampToValueAtTime(loudness, at + 0.008);
      volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
      drop.connect(volume).connect(audio.destination);
      drop.start(at);
      drop.stop(at + 0.18);
    });
  } catch {
    // Notifications still arrive if the browser does not support or allow audio.
  }
}

/**
 * Typing and send sounds shared by every text box that posts something (chat, Ask).
 * Alt+T and Alt+S switch them on or off; the choice is remembered on this device.
 */
export function useTypingSounds() {
  const [sounds, setSounds] = useState<TypingSounds>(readSounds);
  const [soundNote, setSoundNote] = useState("");


  /** One soft bell-like note: quick fade-in, slow fade-out, rounded by a low-pass filter. */
  function playNote(audio: AudioContext, frequency: number, at: number, length: number, loudness: number) {
    const oscillator = audio.createOscillator();
    const overtone = audio.createOscillator();
    const overtoneVolume = audio.createGain();
    const volume = audio.createGain();
    const soften = audio.createBiquadFilter();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, at);
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(frequency * 2, at);
    overtoneVolume.gain.setValueAtTime(0.25, at);
    soften.type = "lowpass";
    soften.frequency.setValueAtTime(1800, at);
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(loudness, at + 0.012);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
    oscillator.connect(volume);
    overtone.connect(overtoneVolume).connect(volume);
    volume.connect(soften).connect(audio.destination);
    oscillator.start(at);
    overtone.start(at);
    oscillator.stop(at + length + 0.02);
    overtone.stop(at + length + 0.02);
  }

  // Keyboard typing: a short, crisp click on top of a soft low "thock", like a real key.
  // Each press varies a little so it never sounds robotic; Space and Backspace sound deeper.
  function playTypingKey(key: string, hasModifier: boolean) {
    if (hasModifier || (key.length !== 1 && !["Backspace", "Delete"].includes(key))) return;
    try {
      const audio = getAudio();
      if (!audio) return;
      const now = audio.currentTime;
      const bigKey = key === " " || key === "Backspace" || key === "Delete";
      const vary = 0.9 + Math.random() * 0.2;

      // Click: a few milliseconds of noise, filtered to the bright range of a keycap.
      const length = Math.floor(audio.sampleRate * 0.03);
      const noise = audio.createBuffer(1, length, audio.sampleRate);
      const samples = noise.getChannelData(0);
      for (let index = 0; index < length; index++) samples[index] = Math.random() * 2 - 1;
      const click = audio.createBufferSource();
      click.buffer = noise;
      const clickTone = audio.createBiquadFilter();
      clickTone.type = "bandpass";
      clickTone.frequency.setValueAtTime((bigKey ? 2200 : 3200) * vary, now);
      clickTone.Q.setValueAtTime(1.2, now);
      const clickVolume = audio.createGain();
      clickVolume.gain.setValueAtTime(bigKey ? 0.1 : 0.08, now);
      clickVolume.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
      click.connect(clickTone).connect(clickVolume).connect(audio.destination);
      click.start(now);

      // Thock: the key bottoming out, a quick low tone that drops in pitch.
      const thock = audio.createOscillator();
      const thockVolume = audio.createGain();
      thock.type = "sine";
      thock.frequency.setValueAtTime((bigKey ? 150 : 210) * vary, now);
      thock.frequency.exponentialRampToValueAtTime((bigKey ? 90 : 120) * vary, now + 0.04);
      thockVolume.gain.setValueAtTime(bigKey ? 0.07 : 0.05, now);
      thockVolume.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      thock.connect(thockVolume).connect(audio.destination);
      thock.start(now);
      thock.stop(now + 0.06);
    } catch {
      // Typing still works if the browser does not support or allow audio.
    }
  }

  // Alt+T turns the typing sound on or off; Alt+S does the same for the send sound.
  function toggleSound(kind: keyof TypingSounds) {
    const next = { ...sounds, [kind]: !sounds[kind] };
    setSounds(next);
    setSoundNote(`${kind === "typing" ? "Typing" : "Send"} sound is ${next[kind] ? "on" : "off"}`);
    try {
      window.localStorage.setItem(soundsKey, JSON.stringify(next));
    } catch {
      // The choice still applies until the page is closed.
    }
  }

  useEffect(() => {
    if (!soundNote) return;
    const timerId = window.setTimeout(() => setSoundNote(""), 2200);
    return () => window.clearTimeout(timerId);
  }, [soundNote]);

  // Sending is a milestone: a short rising chime (C, E, G, then high C).
  function playSendSound() {
    try {
      const audio = getAudio();
      if (!audio) return;
      const now = audio.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
        const last = index === 3;
        playNote(audio, frequency, now + index * 0.085, last ? 0.9 : 0.35, last ? 0.04 : 0.03);
      });
    } catch {
      // Message sending still works if the browser does not support or allow audio.
    }
  }

  /** Keys shared by every writing box: Cmd or Ctrl+Enter sends, Alt+T and Alt+S switch the sounds. Returns true when it handled the key. */
  function handleBoxKeys(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
      return true;
    }
    if (event.altKey && !event.metaKey && !event.ctrlKey && (event.code === "KeyT" || event.code === "KeyS")) {
      event.preventDefault();
      toggleSound(event.code === "KeyT" ? "typing" : "send");
      return true;
    }
    return false;
  }

  /** Plays the keyboard click for a key press, when the typing sound is on. */
  function typingSound(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (sounds.typing) playTypingKey(event.key, event.metaKey || event.ctrlKey || event.altKey);
  }

  /** Plays the milestone chime, when the send sound is on. */
  function sendSound() {
    if (sounds.send) playSendSound();
  }

  return { handleBoxKeys, sendSound, soundNote, typingSound };
}
