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
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/PageHeader";
import { useAskTutor } from "@/hooks/useSearch";
import { getApiErrorMessage, getApiErrorStatus } from "@/lib/apiError";

export default function Tutor() {
  const [question, setQuestion] = useState("");
  const tutor = useAskTutor();
  const isEmptyLibrary = getApiErrorStatus(tutor.error) === 422;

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
          />
          <Button
            type="button"
            className="w-fit"
            onClick={() => tutor.mutate(question.trim())}
            disabled={!question.trim() || tutor.isPending}
          >
            {tutor.isPending ? "Asking..." : "Ask tutor"}
          </Button>
          {tutor.isError ? (
            <p className="text-sm text-destructive">
              {isEmptyLibrary
                ? "No owned sources found. Confirm a plan or add lessons, then try again."
                : getApiErrorMessage(tutor.error)}
            </p>
          ) : null}
        </CardContent>
      </Card>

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
              {tutor.data.citations.map((citation) => (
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
              ))}
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
