import type { NameDisplay, Student } from "@/lib/types";

/** The name shown for a student who chose to stay anonymous; avatars show a grey "?" for it. */
export const anonymousName = "Anonymous";

/** The name classmates see, following the student's profile choice. */
export function displayName(student?: Pick<Student, "name" | "nickname" | "showNameAs">, choice?: NameDisplay) {
  if (!student) return "Student";
  const first = student.name.trim().split(/\s+/)[0] || student.name;
  switch (choice ?? student.showNameAs ?? "full") {
    case "first":
      return first;
    case "nickname":
      return student.nickname?.trim() || first;
    case "anonymous":
      return anonymousName;
    default:
      return student.name;
  }
}
