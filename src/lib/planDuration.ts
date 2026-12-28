export function sumMinutes(
  lessons: Array<{ estimatedMinutes?: number }>
): number {
  return lessons.reduce(
    (total, lesson) => total + (lesson.estimatedMinutes ?? 0),
    0
  );
}

export function formatMinutes(total: number): string | null {
  if (total <= 0) return null;
  if (total < 60) return `${total} min`;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
}

export function formatStudySpan(
  totalMinutes: number,
  weeklyHours?: number
): string | null {
  if (
    totalMinutes <= 0 ||
    weeklyHours == null ||
    !Number.isInteger(weeklyHours) ||
    weeklyHours <= 0
  ) {
    return null;
  }
  const weeks = Math.ceil(totalMinutes / (weeklyHours * 60));
  const weekLabel = weeks === 1 ? "week" : "weeks";
  return `about ${weeks} ${weekLabel} at ${weeklyHours}h/week`;
}

export function joinMeta(parts: Array<string | null | undefined>): string {
  return parts.filter((part): part is string => Boolean(part)).join(" · ");
}

export function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
