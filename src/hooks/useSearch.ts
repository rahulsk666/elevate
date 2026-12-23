import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { reindexLibrary, searchLibrary } from "@/api/search";
import { askTutor } from "@/api/tutor";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/apiError";

export function useLibrarySearch() {
  return useMutation({
    mutationFn: (input: { query: string; limit?: number }) =>
      searchLibrary(input),
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Search failed."));
    },
  });
}

export function useReindexLibrary() {
  return useMutation({
    mutationFn: reindexLibrary,
    onSuccess: (data) => {
      toast.success(`Indexed ${data.indexed} lessons`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not rebuild index."));
    },
  });
}

export function useAskTutor() {
  return useMutation({
    mutationFn: (question: string) => askTutor(question),
    onError: (error) => {
      // 422 is handled in-page as an empty-library state.
      if (getApiErrorStatus(error) === 422) return;
      toast.error(getApiErrorMessage(error, "Could not get an answer."));
    },
  });
}
