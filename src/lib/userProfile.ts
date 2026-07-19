import { api, ApiResult } from "@/lib/api";

export type UserProfile = {
  companyName: string;
  companyType: string;
  website: string | null;
};

type RawProfileResponse = {
  payload: { user: { companyName: string; companyType: string; website: string | null } };
};

export async function getUserProfile(token: string): Promise<ApiResult<UserProfile>> {
  const res = await api<RawProfileResponse>("/api/user", { token });
  if (!res.ok) return res;
  const { companyName, companyType, website } = res.data.payload.user;
  return { ok: true, data: { companyName, companyType, website } };
}

export async function updateUserProfile(
  token: string,
  update: { companyName: string; companyType: string; website: string },
): Promise<ApiResult<UserProfile>> {
  const res = await api<RawProfileResponse>("/api/user", {
    method: "PUT",
    token,
    body: update,
  });
  if (!res.ok) return res;
  const { companyName, companyType, website } = res.data.payload.user;
  return { ok: true, data: { companyName, companyType, website } };
}
