import { z } from "zod";

export const profile = z.object({
  sub: z.string().min(1),
  name: z.string().optional(),
  email: z.string().optional(),
});
export type UserProfile = z.infer<typeof profile>;

export async function getUserInfo(issuer: string, token: string) {
  const response = await fetch(new URL("userinfo", issuer), {
    headers: { Authorization: `Bearer ${token}` },
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("Auth0 profile unavailable");
  return profile.parse(await response.json());
}
