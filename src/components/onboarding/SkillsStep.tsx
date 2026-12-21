import { Button } from "@/components/ui/button";
import { AddSkillForm, SkillPills } from "@/components/AddSkillForm";
import { EmptyState } from "@/components/QueryState";

export type ReviewSkill = {
  skillId: string;
  name: string;
  category: string | null;
};

type SkillsStepProps = {
  skills: ReviewSkill[];
  onRemove: (skillId: string) => void;
  onAddCustom: (name: string) => void;
  onBack: () => void;
  onSave: () => void;
  isSaving: boolean;
  isAdding?: boolean;
  error?: string | null;
  addError?: string | null;
};

export function SkillsStep({
  skills,
  onRemove,
  onAddCustom,
  onBack,
  onSave,
  isSaving,
  isAdding = false,
  error,
  addError,
}: SkillsStepProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-fredoka md:text-3xl">Review your skills</h1>
        <p className="text-muted-foreground">
          These skills came from your resume. Remove any that do not fit, or add
          more by name.
        </p>
      </div>

      {skills.length === 0 ? (
        <EmptyState
          title="No skills yet"
          description="Type a skill to add it, or continue and update them later from Account."
        />
      ) : (
        <SkillPills skills={skills} onRemove={onRemove} />
      )}

      <AddSkillForm
        isAdding={isAdding}
        error={addError}
        onAddCustom={onAddCustom}
      />

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={onBack} disabled={isSaving}>
          Back
        </Button>
        <Button type="button" onClick={onSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save and open dashboard"}
        </Button>
      </div>
    </div>
  );
}
