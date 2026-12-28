import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/QueryState";
import { PageHeader } from "@/components/PageHeader";
import { useLibrarySearch, useReindexLibrary } from "@/hooks/useSearch";
import { getApiErrorMessage } from "@/lib/apiError";

export default function Search() {
  const [query, setQuery] = useState("");
  const search = useLibrarySearch();
  const reindex = useReindexLibrary();

  const handleSearch = () => {
    if (!query.trim()) return;
    search.mutate({ query: query.trim() });
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <PageHeader
        title="Search"
        description="Hybrid full-text and semantic search across lessons you own."
      />

      <Card>
        <CardHeader>
          <CardTitle>Find a lesson</CardTitle>
          <CardDescription>
            Results include a snippet and whether the match came from text,
            vectors, or both.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-col gap-3 md:flex-row">
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search your lessons"
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSearch();
              }}
            />
            <Button
              type="button"
              onClick={handleSearch}
              disabled={!query.trim() || search.isPending}
            >
              {search.isPending ? "Searching..." : "Search"}
            </Button>
          </div>
          <Button
            type="button"
            variant="ghost"
            className="w-fit"
            onClick={() => reindex.mutate()}
            disabled={reindex.isPending}
          >
            {reindex.isPending ? "Reindexing..." : "Rebuild index"}
          </Button>
          {search.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(search.error)}
            </p>
          ) : null}
          {reindex.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(reindex.error)}
            </p>
          ) : null}
          {reindex.data ? (
            <p className="text-sm text-muted-foreground">
              Indexed {reindex.data.indexed} lessons.
            </p>
          ) : null}
        </CardContent>
      </Card>

      {!search.data && !search.isPending ? (
        <EmptyState
          title="Search your workspace"
          description="Find lessons, notes, and courses across your library."
          action={{ label: "Browse courses", href: "/courses" }}
        />
      ) : null}

      {search.data && search.data.results.length === 0 ? (
        <EmptyState
          title="No matches"
          description="Try another query, or rebuild the search index after confirming a plan."
          action={{
            label: "Clear search",
            onClick: () => {
              setQuery("");
              search.reset();
            },
          }}
        />
      ) : null}

      {search.data?.results.map((hit) => (
        <Card key={hit.lessonId} className="transition-colors hover:border-primary/40">
          <CardHeader>
            <Link
              to={`/lessons/${hit.lessonId}`}
              className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <CardTitle>{hit.title}</CardTitle>
              <CardDescription>{hit.snippet}</CardDescription>
            </Link>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2">
            {hit.sources.map((source) => (
              <span
                key={source}
                className="rounded-full bg-secondary px-2 py-0.5 text-xs uppercase"
              >
                {source}
              </span>
            ))}
            <Button asChild variant="outline" size="sm">
              <Link to={`/tutor?q=${encodeURIComponent(query)}`}>Ask tutor</Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
