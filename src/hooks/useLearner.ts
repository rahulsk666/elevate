import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/api/keys";
import {
  createSkill,
  getLearnerProfile,
  getLearnerSkills,
  getSkills,
  replaceLearnerSkills,
  upsertLearnerProfile,
} from "@/api/learner";
import { updateProfile } from "@/api/user";
import { getApiErrorMessage } from "@/lib/apiError";
import { useAuthStore } from "@/stores/authStore";
import type {
  SkillProficiency,
  UpdateUserInput,
  UpsertLearnerProfileInput,
} from "@/types/types";

export function useSkillsCatalog() {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.skills,
    queryFn: getSkills,
    enabled: status === "authenticated",
  });
}

export function useCreateSkill() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { name: string; category?: string }) =>
      createSkill(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.skills });
      toast.success("Skill added");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not add skill."));
    },
  });
}

export function useLearnerProfile() {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.learnerProfile,
    queryFn: getLearnerProfile,
    enabled: status === "authenticated",
  });
}

export function useLearnerSkills() {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.learnerSkills,
    queryFn: getLearnerSkills,
    enabled: status === "authenticated",
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const applySession = useAuthStore((state) => state.applySession);
  const accessToken = useAuthStore((state) => state.accessToken);
  const refreshToken = useAuthStore((state) => state.refreshToken);

  return useMutation({
    mutationFn: (input: UpdateUserInput) => updateProfile(input),
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.profile, user);
      if (accessToken && refreshToken) {
        applySession(user, accessToken, refreshToken);
      }
      toast.success("Profile updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update profile."));
    },
  });
}

export function useUpsertLearnerProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpsertLearnerProfileInput) =>
      upsertLearnerProfile(input),
    onSuccess: (profile) => {
      queryClient.setQueryData(queryKeys.learnerProfile, profile);
      toast.success("Learner profile saved");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not save learner profile."));
    },
  });
}

export function useReplaceLearnerSkills() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (
      skills: Array<{ skillId: string; proficiency: SkillProficiency }>
    ) => replaceLearnerSkills(skills),
    onSuccess: (skills) => {
      queryClient.setQueryData(queryKeys.learnerSkills, skills);
      toast.success("Skills saved");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not save skills."));
    },
  });
}
