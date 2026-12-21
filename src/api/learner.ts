import axios from "axios";
import api from "@/lib/axios";
import type {
  LearnerProfile,
  LearnerSkill,
  Skill,
  SkillProficiency,
  UpsertLearnerProfileInput,
} from "@/types/types";

export async function getSkills(): Promise<Skill[]> {
  const { data } = await api.get<Skill[]>("/skills");
  return data;
}

export async function createSkill(input: {
  name: string;
  category?: string;
}): Promise<Skill> {
  const { data } = await api.post<Skill>("/skills", input);
  return data;
}

export async function getLearnerProfile(): Promise<LearnerProfile | null> {
  try {
    const { data } = await api.get<LearnerProfile>("/learner/profile");
    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function upsertLearnerProfile(
  input: UpsertLearnerProfileInput
): Promise<LearnerProfile> {
  const { data } = await api.put<LearnerProfile>("/learner/profile", input);
  return data;
}

export async function getLearnerSkills(): Promise<LearnerSkill[]> {
  const { data } = await api.get<LearnerSkill[]>("/learner/skills");
  return data;
}

export async function replaceLearnerSkills(
  skills: Array<{ skillId: string; proficiency: SkillProficiency }>
): Promise<LearnerSkill[]> {
  const { data } = await api.put<LearnerSkill[]>("/learner/skills", { skills });
  return data;
}
