import { Button } from "@/components/ui/button";

type WelcomeStepProps = {
  name?: string;
  onStart: () => void;
};

export function WelcomeStep({ name, onStart }: WelcomeStepProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-primary">Welcome to Elevate</p>
        <h1 className="text-2xl font-fredoka md:text-3xl">
          {name ? `Hi ${name}, let's set up your learning profile` : "Let's set up your learning profile"}
        </h1>
        <p className="text-muted-foreground">
          A few short questions help Elevate size your path, map your skills,
          and open a dashboard that matches where you are today.
        </p>
      </div>
      <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
        <li>Upload a resume if you want skills and bio filled in for you.</li>
        <li>Confirm your target role and weekly study hours.</li>
        <li>Review parsed skills, remove any extras, or add more.</li>
      </ul>
      <Button type="button" className="w-fit" onClick={onStart}>
        Start setup
      </Button>
    </div>
  );
}
