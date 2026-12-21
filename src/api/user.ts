import api from "@/lib/axios";
import { mapUser, type User } from "@/types/types";

export async function getProfile(): Promise<User> {
  const { data } = await api.get("/user/profile");
  return mapUser(data);
}
