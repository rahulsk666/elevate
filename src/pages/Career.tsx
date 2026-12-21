import { useMemo, useState } from "react";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/PageHeader";
import { useCreateCareerTarget } from "@/hooks/useCareer";
import { getApiErrorMessage } from "@/lib/apiError";
import { useCareerStore } from "@/stores/careerStore";
import type { GapSkill, SkillProficiency } from "@/types/types";

const PROFICIENCIES: SkillProficiency[] = ["have", "partial", "missing"];

function groupByProficiency(skills: GapSkill[]) {
  return PROFICIENCIES.map((proficiency) => ({
    proficiency,
    skills: skills.filter((skill) => skill.proficiency === proficiency),
  }));
}

export default function Career() {
  const createTarget = useCreateCareerTarget();
  const target = useCareerStore((state) => state.target);
  const [title, setTitle] = useState("");
  const [jdText, setJdText] = useState("");

  const groups = useMemo(
    () => groupByProficiency(target?.gapReport ?? []),
    [target]
  );

  const handleSubmit = () => {
    if (!title.trim()) return;
    createTarget.mutate({
      title: title.trim(),
      jdText: jdText.trim() || undefined,
    });
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <PageHeader
        title="Career"
        description="Create a job target, review the skill gap, then plan from that target."
      />

      <Card>
        <CardHeader>
          <CardTitle>Job target</CardTitle>
          <CardDescription>
            The API returns the gap report once. Elevate keeps the latest result
            in this session so you can plan from it.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="jobTitle">Title</Label>
            <Input
              id="jobTitle"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Backend engineer"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="jdText">Job description</Label>
            <Textarea
              id="jdText"
              value={jdText}
              onChange={(event) => setJdText(event.target.value)}
              placeholder="Paste the job description"
            />
          </div>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={!title.trim() || createTarget.isPending}
          >
            {createTarget.isPending ? "Analyzing..." : "Analyze gap"}
          </Button>
          {createTarget.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(createTarget.error)}
            </p>
          ) : null}
        </CardContent>
      </Card>

      {target ? (
        <Card>
          <CardHeader>
            <CardTitle>{target.title}</CardTitle>
            <CardDescription>
              Skills grouped by have, partial, and missing. Must-have skills are
              marked separately from nice-to-have.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            {groups.map((group) => (
              <div key={group.proficiency} className="flex flex-col gap-2">
                <h2 className="text-sm font-semibold capitalize">
                  {group.proficiency}
                </h2>
                {group.skills.length === 0 ? (
                  <p className="text-sm text-muted-foreground">None</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {group.skills.map((skill) => (
                      <span
                        key={skill.skillId}
                        className="rounded-full border px-3 py-1 text-sm"
                      >
                        {skill.name}
                        <span className="ml-2 text-xs uppercase text-muted-foreground">
                          {skill.requirement}
                        </span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <Button asChild className="w-fit">
              <Link to={`/plan?jobTargetId=${target.jobTargetId}`}>
                Plan from this target
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
