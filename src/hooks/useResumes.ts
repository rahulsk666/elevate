import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/api/keys";
import {
  compileResume,
  createResume,
  deleteResume,
  generateResumeFromProfile,
  getResume,
  importResume,
  listResumes,
  setPrimaryResume,
  tailorResume,
  updateResume,
} from "@/api/resumes";
import { getApiErrorMessage } from "@/lib/apiError";
import { useAuthStore } from "@/stores/authStore";
import type {
  ImportResumeInput,
  Resume,
  TailorResumeInput,
} from "@/types/types";

export function useResumes(kind?: "master" | "tailored") {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: kind
      ? [...queryKeys.resumes, kind]
      : queryKeys.resumes,
    queryFn: () => listResumes(kind),
    enabled: status === "authenticated",
  });
}

export function useResume(id: string) {
  const status = useAuthStore((state) => state.status);

  return useQuery({
    queryKey: queryKeys.resume(id),
    queryFn: () => getResume(id),
    enabled: status === "authenticated" && Boolean(id),
  });
}

export function useCreateResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      title: string;
      kind: "master" | "tailored";
      latexSource?: string;
      structuredData?: unknown;
    }) => createResume(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.resumes });
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.resumes, "master"],
      });
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.resumes, "tailored"],
      });
      toast.success("Resume saved");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not save resume."));
    },
  });
}

export function useUpdateResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<Resume> }) =>
      updateResume(id, input),
    onSuccess: (_, { id }) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.resumes });
      void queryClient.invalidateQueries({ queryKey: queryKeys.resume(id) });
      toast.success("Resume updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update resume."));
    },
  });
}

export function useDeleteResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteResume(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.resumes });
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.resumes, "master"],
      });
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.resumes, "tailored"],
      });
      toast.success("Resume deleted");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not delete resume."));
    },
  });
}

export function useSetPrimaryResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => setPrimaryResume(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.resumes });
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.resumes, "master"],
      });
      toast.success("Primary resume updated");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not set primary resume."));
    },
  });
}

export function useImportResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { file: File; options?: ImportResumeInput }) =>
      importResume(input.file, input.options),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.resumes });
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.resumes, "master"],
      });
      toast.success("Resume imported");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not import resume."));
    },
  });
}

export function useGenerateResumeFromProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => generateResumeFromProfile(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.resumes });
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.resumes, "master"],
      });
      toast.success("Resume generated from your profile");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not generate resume."));
    },
  });
}

export function useCompileResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => compileResume(id),
    onSuccess: (_, id) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.resumes });
      void queryClient.invalidateQueries({ queryKey: queryKeys.resume(id) });
      toast.success("Resume compiled");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not compile resume."));
    },
  });
}

export function useTailorResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: TailorResumeInput }) =>
      tailorResume(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.resumes });
      void queryClient.invalidateQueries({
        queryKey: [...queryKeys.resumes, "tailored"],
      });
      toast.success("Tailored resume created");
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not tailor resume."));
    },
  });
}
