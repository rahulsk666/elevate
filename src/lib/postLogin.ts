import { getLearnerProfile } from "@/api/learner";

export async function resolvePostLoginPath(): Promise<
  "/dashboard" | "/onboarding"
> {
  const profile = await getLearnerProfile();
  return profile ? "/dashboard" : "/onboarding";
}
