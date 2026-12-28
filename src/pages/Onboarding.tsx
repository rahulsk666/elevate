import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PostLoginNavigate } from "@/auth/PostLoginNavigate";
import { takePostLoginNext } from "@/lib/postLogin";
import { AppLoader } from "@/components/AppLoader";
import { BrandLogo } from "@/components/BrandLogo";
import { QueryError } from "@/components/QueryState";
import { ProfileStep, type ProfileDraft } from "@/components/onboarding/ProfileStep";
import { ResumeStep } from "@/components/onboarding/ResumeStep";
import { SkillsStep } from "@/components/onboarding/SkillsStep";
import { WelcomeStep } from "@/components/onboarding/WelcomeStep";
import { useAuth } from "@/hooks/useAuth";
import {
  useCreateSkill,
  useLearnerProfile,
  useLearnerSkills,
  useReplaceLearnerSkills,
  useUpdateProfile,
  useUpsertLearnerProfile,
} from "@/hooks/useLearner";
import { useParseResume } from "@/hooks/useResume";
import { getApiErrorMessage } from "@/lib/apiError";
import type {
  LearnerSkill,
  ResumeParseResult,
  Skill,
} from "@/types/types";

type OnboardingStep = "welcome" | "resume" | "profile" | "skills";

const STEPS: OnboardingStep[] = ["welcome", "resume", "profile", "skills"];

function skillsFromParse(result: ResumeParseResult): LearnerSkill[] {
  if (Array.isArray(result.learnerSkills) && result.learnerSkills.length > 0) {
    return result.learnerSkills;
  }
  return (result.skills ?? []).map((skill) => ({
    skillId: skill.skillId,
    slug: skill.slug,
    name: skill.name,
    category: null,
    proficiency: "have" as const,
  }));
}

function mergeSkills(
  primary: LearnerSkill[],
  secondary: LearnerSkill[]
): LearnerSkill[] {
  const byId = new Map<string, LearnerSkill>();
  for (const skill of [...primary, ...secondary]) {
    if (!skill?.skillId) continue;
    byId.set(skill.skillId, skill);
  }
  return [...byId.values()];
}

function OnboardingWizard({
  initialProfile,
  initialSkills,
}: {
  initialProfile: ProfileDraft;
  initialSkills: LearnerSkill[];
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const learnerSkills = useLearnerSkills();
  const parseResume = useParseResume();
  const updateUser = useUpdateProfile();
  const saveLearner = useUpsertLearnerProfile();
  const saveSkills = useReplaceLearnerSkills();
  const createSkill = useCreateSkill();

  const [step, setStep] = useState<OnboardingStep>("welcome");
  const [profile, setProfile] = useState<ProfileDraft>(initialProfile);
  const [reviewSkills, setReviewSkills] = useState<LearnerSkill[]>(initialSkills);
  const [parsedPreview, setParsedPreview] = useState<string | null>(null);
  const [parsedSkillCount, setParsedSkillCount] = useState<number | undefined>();
  const [parsedCurrentRole, setParsedCurrentRole] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const stepIndex = STEPS.indexOf(step);
  const isSaving =
    updateUser.isPending || saveLearner.isPending || saveSkills.isPending;

  const handleSave = async () => {
    setSaveError(null);
    const hours = profile.weeklyHours.trim();

    try {
      await updateUser.mutateAsync({
        name: profile.name.trim() || undefined,
        bio: profile.bio.trim() || undefined,
      });
      await saveSkills.mutateAsync(
        reviewSkills.map((skill) => ({
          skillId: skill.skillId,
          proficiency: skill.proficiency,
        }))
      );
      await saveLearner.mutateAsync({
        headline: profile.headline.trim() || undefined,
        targetRole: profile.targetRole.trim() || undefined,
        weeklyHours: hours ? Number(hours) : undefined,
      });
      navigate(takePostLoginNext() ?? "/dashboard", { replace: true });
    } catch (error) {
      setSaveError(getApiErrorMessage(error, "Could not save your setup."));
    }
  };

  const continueFromProfile = async () => {
    const refreshed = await learnerSkills.refetch();
    setReviewSkills((current) =>
      mergeSkills(refreshed.data ?? [], current)
    );
    setStep("skills");
  };

  const addSkill = (skill: Skill) => {
    setReviewSkills((current) => {
      if (current.some((item) => item.skillId === skill.id)) {
        return current;
      }
      return [
        ...current,
        {
          skillId: skill.id,
          slug: skill.slug,
          name: skill.name,
          category: skill.category,
          proficiency: "have",
        },
      ];
    });
  };

  const addCustomSkill = async (name: string) => {
    setSaveError(null);
    try {
      const skill = await createSkill.mutateAsync({ name });
      addSkill(skill);
    } catch (error) {
      setSaveError(getApiErrorMessage(error, "Could not add that skill."));
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-6 md:px-6 md:py-10">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8">
        <BrandLogo size="md" />

        <div className="flex items-center gap-2">
          {STEPS.map((item, index) => {
            const reached = index <= stepIndex;
            const barClass = `h-1.5 flex-1 rounded-full ${
              reached ? "bg-primary" : "bg-muted"
            }`;
            if (index < stepIndex) {
              return (
                <button
                  key={item}
                  type="button"
                  aria-label={`Back to ${item}`}
                  className="flex h-6 flex-1 items-center outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => setStep(item)}
                >
                  <span className={`${barClass} w-full`} />
                </button>
              );
            }
            return <div key={item} className={barClass} />;
          })}
        </div>

        {step === "welcome" ? (
          <WelcomeStep
            name={user?.name}
            onStart={() => setStep("resume")}
          />
        ) : null}

        {step === "resume" ? (
          <ResumeStep
            isParsing={parseResume.isPending}
            error={parseResume.error}
            parsedPreview={parsedPreview}
            parsedSkillCount={parsedSkillCount}
            parsedCurrentRole={parsedCurrentRole}
            onParse={(file) => {
              parseResume.mutate(file, {
                onSuccess: (result) => {
                  const parsedSkills = skillsFromParse(result);
                  const currentRole = result.currentRole?.trim() ?? "";
                  const parsedBio = result.bio?.trim() ?? "";
                  setParsedPreview(result.textPreview);
                  setParsedSkillCount(parsedSkills.length);
                  setParsedCurrentRole(currentRole || null);
                  setReviewSkills(parsedSkills);
                  setProfile((current) => ({
                    ...current,
                    bio: current.bio.trim() ? current.bio : parsedBio,
                    headline: current.headline.trim()
                      ? current.headline
                      : currentRole,
                    targetRole: "",
                  }));
                },
              });
            }}
            onSkip={() => {
              setReviewSkills([]);
              setParsedPreview(null);
              setParsedSkillCount(undefined);
              setParsedCurrentRole(null);
              setStep("profile");
            }}
            onContinue={() => setStep("profile")}
          />
        ) : null}

        {step === "profile" ? (
          <div className="flex flex-col gap-4">
            <ProfileStep
              value={profile}
              onChange={setProfile}
              onBack={() => setStep("resume")}
              onContinue={() => void continueFromProfile()}
              continueLabel="Review skills"
              isContinuing={isSaving}
            />
            {saveError ? (
              <p className="text-sm text-destructive">{saveError}</p>
            ) : null}
          </div>
        ) : null}

        {step === "skills" ? (
          learnerSkills.isLoading ? (
            <AppLoader fullScreen={false} label="Loading your skills..." />
          ) : learnerSkills.isError ? (
            <QueryError
              title="Could not load skills"
              error={learnerSkills.error}
              onRetry={() => {
                void learnerSkills.refetch();
              }}
            />
          ) : (
            <SkillsStep
              skills={reviewSkills}
              onRemove={(skillId) =>
                setReviewSkills((current) =>
                  current.filter((skill) => skill.skillId !== skillId)
                )
              }
              onAddCustom={(name) => void addCustomSkill(name)}
              onBack={() => setStep("profile")}
              onSave={() => void handleSave()}
              isSaving={isSaving}
              isAdding={createSkill.isPending}
              error={saveError}
            />
          )
        ) : null}
      </div>
    </div>
  );
}

export default function Onboarding() {
  const { user } = useAuth();
  const profile = useLearnerProfile();
  const skills = useLearnerSkills();

  if (profile.isLoading || skills.isLoading) {
    return <AppLoader label="Preparing your setup..." />;
  }

  if (profile.isError || skills.isError) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-6">
        <QueryError
          title="Could not load onboarding"
          error={profile.error ?? skills.error}
          onRetry={() => {
            void profile.refetch();
            void skills.refetch();
          }}
        />
      </div>
    );
  }

  if (profile.data) {
    return <PostLoginNavigate fallback="/dashboard" />;
  }

  return (
    <OnboardingWizard
      key={user?.id ?? "user"}
      initialProfile={{
        name: user?.name ?? "",
        bio: user?.bio ?? "",
        headline: "",
        targetRole: "",
        weeklyHours: "",
      }}
      initialSkills={skills.data ?? []}
    />
  );
}
