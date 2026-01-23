import { jwtDecode } from "jwt-decode";

type JwtPayload = {
  exp: number;
  iat: number;
  id: string;
};

export function isTokenValid(token: string) {
  try {
    const decoded = jwtDecode<JwtPayload>(token);
    return decoded.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}
