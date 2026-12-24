import Image from "next/image";
import type { CSSProperties } from "react";
import { anonymousName } from "@/lib/names";

/**
 * A round profile photo, or else a round initial. The initial's color comes from the first
 * letter only, so names that start with the same letter share a color and different letters
 * never do. An anonymous student gets a neutral grey "?" that reveals nothing about them,
 * so their photo is never shown.
 */
export function Avatar({ name, photo, size }: { name?: string; photo?: string; size?: "large" | "small" | "tiny" }) {
  const sizeClass = size ? ` avatar-${size}` : "";
  if (name === anonymousName) {
    return <span aria-hidden="true" className={`avatar avatar-anonymous${sizeClass}`}>?</span>;
  }
  if (photo) {
    return (
      <span aria-hidden="true" className={`avatar avatar-photo${sizeClass}`}>
        <Image alt="" height={128} src={photo} unoptimized width={128} />
      </span>
    );
  }
  const initial = (name?.trim().charAt(0) || "?").toUpperCase();
  const letter = initial.charCodeAt(0) % 26;
  // The golden-angle step puts every pair of letters far apart on the color wheel,
  // and alternating letters get a lighter fill so near hues still look different.
  const hue = Math.round((letter * 137.508) % 360);
  const fill = letter % 2 ? 28 : 20;
  return (
    <span
      aria-hidden="true"
      className={`avatar${sizeClass}`}
      style={{ "--avatar-hue": hue, "--avatar-fill": `${fill}%` } as CSSProperties}
    >
      {initial}
    </span>
  );
}
