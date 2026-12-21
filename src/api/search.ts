import api, { AI_TIMEOUT_MS } from "@/lib/axios";
import type { ReindexResult, SearchResult } from "@/types/types";

export async function searchLibrary(input: {
  query: string;
  limit?: number;
}): Promise<SearchResult> {
  const { data } = await api.post<SearchResult>("/search", input, {
    timeout: AI_TIMEOUT_MS,
  });
  return data;
}

export async function reindexLibrary(): Promise<ReindexResult> {
  const { data } = await api.post<ReindexResult>(
    "/search/reindex",
    {},
    { timeout: AI_TIMEOUT_MS }
  );
  return data;
}
