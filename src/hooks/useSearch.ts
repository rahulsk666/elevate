import { useMutation } from "@tanstack/react-query";
import { reindexLibrary, searchLibrary } from "@/api/search";
import { askTutor } from "@/api/tutor";

export function useLibrarySearch() {
  return useMutation({
    mutationFn: (input: { query: string; limit?: number }) =>
      searchLibrary(input),
  });
}

export function useReindexLibrary() {
  return useMutation({
    mutationFn: reindexLibrary,
  });
}

export function useAskTutor() {
  return useMutation({
    mutationFn: (question: string) => askTutor(question),
  });
}
