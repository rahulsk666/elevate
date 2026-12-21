import api from "@/lib/axios";
import { mapUser, type UpdateUserInput, type User } from "@/types/types";

export async function getProfile(): Promise<User> {
  const { data } = await api.get("/user/profile");
  return mapUser(data);
}

export async function updateProfile(input: UpdateUserInput): Promise<User> {
  const { data } = await api.patch("/user", input);
  return mapUser(data);
}
