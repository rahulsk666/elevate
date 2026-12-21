import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type ProfileDraft = {
  name: string;
  bio: string;
  headline: string;
  targetRole: string;
  weeklyHours: string;
};

type ProfileStepProps = {
  value: ProfileDraft;
  onChange: (value: ProfileDraft) => void;
  onBack: () => void;
  onContinue: () => void;
  continueLabel?: string;
  isContinuing?: boolean;
};

export function ProfileStep({
  value,
  onChange,
  onBack,
  onContinue,
  continueLabel = "Review skills",
  isContinuing = false,
}: ProfileStepProps) {
  const hours = value.weeklyHours.trim();
  const hoursValid =
    hours.length === 0 || (Number.isInteger(Number(hours)) && Number(hours) >= 0);
  const targetRoleValid = value.targetRole.trim().length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-fredoka md:text-3xl">Tell us about your learning</h1>
        <p className="text-muted-foreground">
          Your current role comes from the resume. Enter the target role you
          want to grow into.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="onboarding-name">Name</Label>
          <Input
            id="onboarding-name"
            value={value.name}
            onChange={(event) =>
              onChange({ ...value, name: event.target.value })
            }
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="onboarding-headline">Current role</Label>
          <Input
            id="onboarding-headline"
            value={value.headline}
            onChange={(event) =>
              onChange({ ...value, headline: event.target.value })
            }
            placeholder="Software Engineer"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="onboarding-role">Target role</Label>
          <Input
            id="onboarding-role"
            value={value.targetRole}
            onChange={(event) =>
              onChange({ ...value, targetRole: event.target.value })
            }
            placeholder="Enter the role you want next"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="onboarding-hours">Weekly hours</Label>
          <Input
            id="onboarding-hours"
            type="number"
            min={0}
            value={value.weeklyHours}
            onChange={(event) =>
              onChange({ ...value, weeklyHours: event.target.value })
            }
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="onboarding-bio">Bio</Label>
          <Textarea
            id="onboarding-bio"
            value={value.bio}
            onChange={(event) =>
              onChange({ ...value, bio: event.target.value })
            }
          />
        </div>
      </div>

      {!targetRoleValid ? (
        <p className="text-sm text-muted-foreground">
          Enter a target role to continue.
        </p>
      ) : null}
      {!hoursValid ? (
        <p className="text-sm text-destructive">
          Weekly hours must be a whole number, 0 or greater.
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={onBack}
          disabled={isContinuing}
        >
          Back
        </Button>
        <Button
          type="button"
          onClick={onContinue}
          disabled={!hoursValid || !targetRoleValid || isContinuing}
        >
          {isContinuing ? "Saving..." : continueLabel}
        </Button>
      </div>
    </div>
  );
}
