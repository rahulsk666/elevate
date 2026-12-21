import { useMemo, useState } from "react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { QueryError } from "@/components/QueryState";
import { PageHeader } from "@/components/PageHeader";
import { useAuth } from "@/hooks/useAuth";
import {
  useLearnerProfile,
  useLearnerSkills,
  useReplaceLearnerSkills,
  useSkillsCatalog,
  useUpdateProfile,
  useUpsertLearnerProfile,
} from "@/hooks/useLearner";
import { getApiErrorMessage } from "@/lib/apiError";
import type {
  LearnerProfile,
  LearnerSkill,
  Skill,
  SkillProficiency,
  User,
} from "@/types/types";

const PROFICIENCIES: SkillProficiency[] = ["have", "partial", "missing"];

function skillDraftFrom(skills: LearnerSkill[]) {
  const next: Record<string, SkillProficiency> = {};
  for (const skill of skills) {
    next[skill.skillId] = skill.proficiency;
  }
  return next;
}

function AccountForms({
  user,
  profile,
  skills,
  catalog,
}: {
  user: User | null;
  profile: LearnerProfile | null;
  skills: LearnerSkill[];
  catalog: Skill[];
}) {
  const updateUser = useUpdateProfile();
  const saveLearner = useUpsertLearnerProfile();
  const saveSkills = useReplaceLearnerSkills();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [headline, setHeadline] = useState(profile?.headline ?? "");
  const [targetRole, setTargetRole] = useState(profile?.targetRole ?? "");
  const [weeklyHours, setWeeklyHours] = useState(
    profile?.weeklyHours != null ? String(profile.weeklyHours) : ""
  );
  const [skillDraft, setSkillDraft] = useState(() => skillDraftFrom(skills));

  const selectedSkills = useMemo(
    () =>
      Object.entries(skillDraft).map(([skillId, proficiency]) => ({
        skillId,
        proficiency,
      })),
    [skillDraft]
  );

  return (
    <div className="flex flex-col gap-6 w-full">
      <PageHeader
        title="Account"
        description="Update your profile, weekly hours, and skill proficiency."
      />

      <Card>
        <CardHeader>
          <CardTitle>User profile</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
            />
          </div>
          <Button
            type="button"
            className="w-fit"
            disabled={updateUser.isPending}
            onClick={() =>
              updateUser.mutate({
                name: name.trim() || undefined,
                email: email.trim() || undefined,
                bio: bio.trim() || undefined,
              })
            }
          >
            {updateUser.isPending ? "Saving..." : "Save profile"}
          </Button>
          {updateUser.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(updateUser.error)}
            </p>
          ) : null}
          {updateUser.isSuccess ? (
            <p className="text-sm text-muted-foreground">Profile saved.</p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Learner profile</CardTitle>
          <CardDescription>
            These details help the planner size a path to your available time.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="headline">Headline</Label>
            <Input
              id="headline"
              value={headline}
              onChange={(event) => setHeadline(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="targetRole">Target role</Label>
            <Input
              id="targetRole"
              value={targetRole}
              onChange={(event) => setTargetRole(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="hours">Weekly hours</Label>
            <Input
              id="hours"
              type="number"
              min={0}
              value={weeklyHours}
              onChange={(event) => setWeeklyHours(event.target.value)}
            />
          </div>
          <Button
            type="button"
            className="w-fit"
            disabled={saveLearner.isPending}
            onClick={() =>
              saveLearner.mutate({
                headline: headline.trim() || undefined,
                targetRole: targetRole.trim() || undefined,
                weeklyHours: weeklyHours.trim()
                  ? Number(weeklyHours)
                  : undefined,
              })
            }
          >
            {saveLearner.isPending ? "Saving..." : "Save learner profile"}
          </Button>
          {saveLearner.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(saveLearner.error)}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Skills</CardTitle>
          <CardDescription>
            Set proficiency for catalog skills. Saving replaces the full set.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {catalog.map((skill) => (
            <div
              key={skill.id}
              className="flex flex-col gap-2 rounded-lg border p-3 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="font-medium">{skill.name}</p>
                <p className="text-xs text-muted-foreground">
                  {skill.category || skill.slug}
                </p>
              </div>
              <select
                className="h-9 rounded-md border bg-transparent px-3 text-sm"
                value={skillDraft[skill.id] ?? ""}
                onChange={(event) => {
                  const value = event.target.value as SkillProficiency | "";
                  setSkillDraft((current) => {
                    const next = { ...current };
                    if (!value) {
                      delete next[skill.id];
                    } else {
                      next[skill.id] = value;
                    }
                    return next;
                  });
                }}
              >
                <option value="">Not set</option>
                {PROFICIENCIES.map((proficiency) => (
                  <option key={proficiency} value={proficiency}>
                    {proficiency}
                  </option>
                ))}
              </select>
            </div>
          ))}
          <Button
            type="button"
            className="w-fit"
            disabled={saveSkills.isPending}
            onClick={() => saveSkills.mutate(selectedSkills)}
          >
            {saveSkills.isPending ? "Saving..." : "Save skills"}
          </Button>
          {saveSkills.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(saveSkills.error)}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

export default function Account() {
  const { user } = useAuth();
  const learnerProfile = useLearnerProfile();
  const learnerSkills = useLearnerSkills();
  const catalog = useSkillsCatalog();

  if (learnerProfile.isLoading || learnerSkills.isLoading || catalog.isLoading) {
    return <Skeleton className="h-64" />;
  }

  if (learnerProfile.isError || learnerSkills.isError || catalog.isError) {
    return (
      <QueryError
        title="Could not load account"
        error={learnerProfile.error ?? learnerSkills.error ?? catalog.error}
        onRetry={() => {
          void learnerProfile.refetch();
          void learnerSkills.refetch();
          void catalog.refetch();
        }}
      />
    );
  }

  return (
    <AccountForms
      key={`${user?.id ?? "user"}-${learnerProfile.data?.id ?? "new"}`}
      user={user}
      profile={learnerProfile.data ?? null}
      skills={learnerSkills.data ?? []}
      catalog={catalog.data ?? []}
    />
  );
}
