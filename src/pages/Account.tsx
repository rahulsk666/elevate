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
import { setPassword } from "@/api/auth";
import { getProfile } from "@/api/user";
import { queryKeys } from "@/api/keys";
import { queryClient } from "@/lib/queryClient";
import { getApiErrorMessage, getAuthErrorMessage } from "@/lib/apiError";
import {
  normalizeUsername,
  validatePassword,
  validateUsername,
} from "@/lib/authForm";
import { useAuthStore } from "@/stores/authStore";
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
  const [username, setUsername] = useState(user?.username ?? "");
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [bio, setBio] = useState(user?.bio ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [savingPassword, setSavingPassword] = useState(false);
  const applySession = useAuthStore((state) => state.applySession);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);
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

      <nav className="flex flex-wrap gap-2" aria-label="Account sections">
        <Button asChild variant="outline" size="sm">
          <a href="#profile">Profile</a>
        </Button>
        <Button asChild variant="outline" size="sm">
          <a href="#password">Password</a>
        </Button>
        <Button asChild variant="outline" size="sm">
          <a href="#skills">Skills</a>
        </Button>
      </nav>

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

      <Card id="profile" className="scroll-mt-6">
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
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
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
            onClick={() => {
              const nextUsername = username.trim()
                ? normalizeUsername(username)
                : undefined;
              if (nextUsername) {
                const nextUsernameError = validateUsername(nextUsername);
                if (nextUsernameError) {
                  setUsernameError(nextUsernameError);
                  return;
                }
              }
              setUsernameError(null);
              updateUser.mutate({
                name: name.trim() || undefined,
                email: email.trim() || undefined,
                username: nextUsername,
                bio: bio.trim() || undefined,
              });
            }}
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
          {usernameError ? (
            <p className="text-sm text-destructive">{usernameError}</p>
          ) : null}
        </CardContent>
      </Card>

      <Card id="password" className="scroll-mt-6">
        <CardHeader>
          <CardTitle>
            {user?.hasPassword ? "Change password" : "Set password"}
          </CardTitle>
          <CardDescription>
            {user?.hasPassword
              ? "Update the password used for email or username login."
              : "Add a password so you can log in with email or username."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {user?.hasPassword ? (
            <div className="flex flex-col gap-2">
              <Label htmlFor="current-password">Current password</Label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
              />
            </div>
          ) : null}
          <div className="flex flex-col gap-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="confirm-password">Confirm password</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
            />
          </div>
          <Button
            type="button"
            className="w-fit"
            disabled={savingPassword}
            onClick={() => {
              void (async () => {
                setPasswordError(null);
                setPasswordMessage(null);

                const nextPasswordError = validatePassword(newPassword);
                if (nextPasswordError) {
                  setPasswordError(nextPasswordError);
                  return;
                }
                if (newPassword !== confirmPassword) {
                  setPasswordError("Passwords do not match.");
                  return;
                }
                if (user?.hasPassword && currentPassword.length < 8) {
                  setPasswordError("Current password is required.");
                  return;
                }

                setSavingPassword(true);
                try {
                  const result = await setPassword({
                    password: newPassword,
                    currentPassword: user?.hasPassword
                      ? currentPassword
                      : undefined,
                  });
                  const profileUser = await getProfile();
                  queryClient.setQueryData(queryKeys.profile, profileUser);
                  if (accessToken && refreshToken) {
                    applySession(profileUser, accessToken, refreshToken);
                  }
                  setCurrentPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
                  setPasswordMessage(result.message || "Password updated");
                } catch (error) {
                  setPasswordError(getAuthErrorMessage(error));
                } finally {
                  setSavingPassword(false);
                }
              })();
            }}
          >
            {savingPassword
              ? "Saving..."
              : user?.hasPassword
                ? "Change password"
                : "Set password"}
          </Button>
          {passwordError ? (
            <p className="text-sm text-destructive">{passwordError}</p>
          ) : null}
          {passwordMessage ? (
            <p className="text-sm text-muted-foreground">{passwordMessage}</p>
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

      <Card id="skills" className="scroll-mt-6">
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
