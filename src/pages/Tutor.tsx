import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/QueryState";
import { PageHeader } from "@/components/PageHeader";
import { useAskTutor } from "@/hooks/useSearch";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/apiError";

export default function Tutor() {
  const [searchParams] = useSearchParams();
  const queryQuestion = searchParams.get("q") ?? "";
  const [question, setQuestion] = useState(queryQuestion);
  const [seenQuery, setSeenQuery] = useState(queryQuestion);
  if (queryQuestion !== seenQuery) {
    setSeenQuery(queryQuestion);
    if (queryQuestion) setQuestion(queryQuestion);
  }
  const tutor = useAskTutor();
  const isEmptyLibrary = getApiErrorStatus(tutor.error) === 422;

  const ask = () => {
    if (!question.trim() || tutor.isPending) return;
    tutor.mutate(question.trim());
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <PageHeader
        title="Tutor"
        description="Ask a question and get an answer cited from lessons you own."
      />

      <Card>
        <CardHeader>
          <CardTitle>Ask a question</CardTitle>
          <CardDescription>
            The tutor only answers from your library. Confirm a plan first if
            you have no lessons yet.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <Textarea
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="How do I structure a NestJS module?"
            onKeyDown={(event) => {
              if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
                event.preventDefault();
                ask();
              }
            }}
          />
          <Button
            type="button"
            className="w-fit"
            onClick={ask}
            disabled={!question.trim() || tutor.isPending}
          >
            {tutor.isPending ? "Asking..." : "Ask tutor"}
          </Button>
          {tutor.isError && !isEmptyLibrary ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(tutor.error)}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {!tutor.data && !tutor.isPending && !tutor.isError ? (
        <EmptyState
          title="Ask your AI Tutor"
          description="Get explanations grounded in the courses and notes you already own."
          action={{ label: "Plan a goal", href: "/plan" }}
        />
      ) : null}

      {isEmptyLibrary ? (
        <EmptyState
          title="No study material indexed"
          description="Add courses or notes so the tutor can reference your personal library."
          action={{ label: "Add material", href: "/courses" }}
        />
      ) : null}

      {tutor.data ? (
        <Card>
          <CardHeader>
            <CardTitle>Answer</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="whitespace-pre-wrap text-sm leading-6">
              {tutor.data.answer}
            </p>
            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold">Citations</h2>
              {tutor.data.citations.length === 0 ? (
                <EmptyState
                  title="No citations yet"
                  description="Referenced lessons will appear here once the tutor can cite your library."
                />
              ) : (
                tutor.data.citations.map((citation) => (
                  <Link
                    key={citation.lessonId}
                    to={`/lessons/${citation.lessonId}`}
                    className="rounded-lg border p-3 hover:border-primary/40"
                  >
                    <p className="font-medium">{citation.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {citation.snippet}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
