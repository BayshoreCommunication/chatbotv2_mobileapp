import { api, ApiResult } from "@/lib/api";

export type TeamMemberStatus = "pending" | "active" | "inactive" | "revoked";

export type TeamMember = {
  id: string;
  owner_id: string;
  name: string;
  email: string;
  status: TeamMemberStatus;
  created_at: string;
  updated_at: string;
};

export function getTeamMembers(token: string): Promise<ApiResult<TeamMember[]>> {
  return api<TeamMember[]>("/api/v1/team-access", { token });
}

export function addTeamMember(
  token: string,
  name: string,
  email: string,
): Promise<ApiResult<TeamMember>> {
  return api<TeamMember>("/api/v1/team-access", {
    method: "POST",
    token,
    body: { name, email },
  });
}

export function toggleTeamMember(
  token: string,
  id: string,
  status: "active" | "inactive",
): Promise<ApiResult<null>> {
  return api<null>(`/api/v1/team-access/${id}/toggle`, {
    method: "PATCH",
    token,
    body: { status },
  });
}

export function revokeTeamMember(token: string, id: string): Promise<ApiResult<null>> {
  return api<null>(`/api/v1/team-access/${id}`, { method: "DELETE", token });
}
