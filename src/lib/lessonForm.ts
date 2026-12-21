import type { LessonType } from "@/types/types";

export const LESSON_TYPES: LessonType[] = ["link", "pdf", "repo", "note", "video"];

export function isYouTubeUrl(value: string) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");
    return host === "youtube.com" || host === "m.youtube.com" || host === "youtu.be";
  } catch {
    return false;
  }
}

export function validateLessonInput(input: {
  title: string;
  lessonType: LessonType;
  url: string;
}) {
  if (!input.title.trim()) return "Title is required.";
  if (input.lessonType === "note") return null;
  if (!input.url.trim()) return "A URL is required for this lesson type.";
  try {
    new URL(input.url.trim());
  } catch {
    return "Enter a valid URL.";
  }
  if (input.lessonType === "video" && !isYouTubeUrl(input.url.trim())) {
    return "Video lessons must use a YouTube URL.";
  }
  return null;
}

export function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const nextIndex = index + direction;
  if (nextIndex < 0 || nextIndex >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(index, 1);
  next.splice(nextIndex, 0, item);
  return next;
}
