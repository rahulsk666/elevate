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
import { AddSkillForm, SkillPills } from "@/components/AddSkillForm";
import { EmptyState, QueryError } from "@/components/QueryState";
import { PageHeader } from "@/components/PageHeader";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/hooks/useAuth";
import {
  useCreateSkill,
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
  const createSkill = useCreateSkill();

  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [headline, setHeadline] = useState(profile?.headline ?? "");
  const [targetRole, setTargetRole] = useState(profile?.targetRole ?? "");
  const [weeklyHours, setWeeklyHours] = useState(
    profile?.weeklyHours != null ? String(profile.weeklyHours) : ""
  );
  const [skillDraft, setSkillDraft] = useState(() => skillDraftFrom(skills));
  const [addedSkills, setAddedSkills] = useState<Skill[]>([]);
  const [addError, setAddError] = useState<string | null>(null);

  const selectedSkills = useMemo(
    () =>
      Object.entries(skillDraft).map(([skillId, proficiency]) => ({
        skillId,
        proficiency,
      })),
    [skillDraft]
  );
  const catalogSkills = useMemo(() => {
    const byId = new Map(catalog.map((skill) => [skill.id, skill]));
    for (const skill of addedSkills) {
      if (!byId.has(skill.id)) byId.set(skill.id, skill);
    }
    return [...byId.values()];
  }, [addedSkills, catalog]);
  const visibleSkills = useMemo(() => {
    const catalogById = new Map(catalogSkills.map((skill) => [skill.id, skill]));
    const savedById = new Map(skills.map((skill) => [skill.skillId, skill]));
    return Object.keys(skillDraft).map((skillId) => {
      const fromCatalog = catalogById.get(skillId);
      const fromSaved = savedById.get(skillId);
      return {
        skillId,
        name: fromCatalog?.name ?? fromSaved?.name ?? "Skill",
        category: fromCatalog?.category ?? fromSaved?.category ?? null,
      };
    });
  }, [catalogSkills, skillDraft, skills]);
  const addCatalogSkill = (skill: Skill) => {
    setAddError(null);
    setSkillDraft((current) => ({
      ...current,
      [skill.id]: current[skill.id] ?? "have",
    }));
  };

  const addCustomSkill = async (name: string) => {
    setAddError(null);
    try {
      const skill = await createSkill.mutateAsync({ name });
      setAddedSkills((current) =>
        current.some((item) => item.id === skill.id)
          ? current
          : [...current, skill]
      );
      addCatalogSkill(skill);
    } catch (error) {
      setAddError(getApiErrorMessage(error, "Could not add that skill."));
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <PageHeader
        title="Account"
        description="Update your profile, weekly hours, and skills."
      />

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Choose light, dark, or follow your system setting.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ThemeToggle />
        </CardContent>
      </Card>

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

      <Card id="skills">
        <CardHeader>
          <CardTitle>Skills</CardTitle>
          <CardDescription>
            Skills appear here after resume parsing, or when you add them
            yourself.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {visibleSkills.length === 0 ? (
            <EmptyState
              title="No skills saved yet"
              description="Add a skill below, or upload a resume during onboarding to fill this list."
            />
          ) : (
            <SkillPills
              skills={visibleSkills}
              onRemove={(skillId) =>
                setSkillDraft((current) => {
                  const next = { ...current };
                  delete next[skillId];
                  return next;
                })
              }
            />
          )}
          <AddSkillForm
            isAdding={createSkill.isPending}
            error={addError}
            onAddCustom={(name) => void addCustomSkill(name)}
          />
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
          {saveSkills.isSuccess ? (
            <p className="text-sm text-muted-foreground">Skills saved.</p>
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
