import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export type SkillPill = {
  skillId: string;
  name: string;
};

export function SkillPills({
  skills,
  onRemove,
}: {
  skills: SkillPill[];
  onRemove: (skillId: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <span
          key={skill.skillId}
          className="inline-flex items-center gap-1 rounded-full border bg-secondary px-2.5 py-1 text-sm text-secondary-foreground"
        >
          {skill.name}
          <button
            type="button"
            className="rounded-full p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
            aria-label={`Remove ${skill.name}`}
            onClick={() => onRemove(skill.skillId)}
          >
            <X className="size-3.5" />
          </button>
        </span>
      ))}
    </div>
  );
}

type AddSkillFormProps = {
  isAdding?: boolean;
  error?: string | null;
  onAddCustom: (name: string) => void;
};

export function AddSkillForm({
  isAdding = false,
  error,
  onAddCustom,
}: AddSkillFormProps) {
  const [customName, setCustomName] = useState("");

  const addCustomSkill = () => {
    const name = customName.trim();
    if (!name || isAdding) return;
    onAddCustom(name);
    setCustomName("");
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">Add a skill</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={customName}
          onChange={(event) => setCustomName(event.target.value)}
          placeholder="Add a skill, like React"
          disabled={isAdding}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addCustomSkill();
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={!customName.trim() || isAdding}
          onClick={addCustomSkill}
        >
          {isAdding ? "Adding..." : "Add skill"}
        </Button>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
