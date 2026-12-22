import { api, ApiResult } from "@/lib/api";

export type TeamMemberStatus = "pending" | "active" | "inactive" | "revoked";
/** admin = the owner's full access, team management included; member = no team management */
export type TeamMemberRole = "admin" | "member";

export type TeamMember = {
  id: string;
  owner_id: string;
  name: string;
  email: string;
  status: TeamMemberStatus;
  role: TeamMemberRole;
  created_at: string;
  updated_at: string;
};

export type TeamOwner = { email: string; company_name: string };

export function getTeamMembers(token: string): Promise<ApiResult<TeamMember[]>> {
  return api<TeamMember[]>("/api/v1/team-access", { token });
}

/** The account owner, shown at the top of the team list. */
export function getTeamOwner(token: string): Promise<ApiResult<TeamOwner>> {
  return api<TeamOwner>("/api/v1/team-access/owner", { token });
}

/** Emails the person a link; they show as pending until they open it. */
export function addTeamMember(
  token: string,
  email: string,
  role: TeamMemberRole = "member",
): Promise<ApiResult<TeamMember>> {
  return api<TeamMember>("/api/v1/team-access", {
    method: "POST",
    token,
    body: { email, role },
  });
}

export function changeTeamMemberRole(
  token: string,
  id: string,
  role: TeamMemberRole,
): Promise<ApiResult<null>> {
  return api<null>(`/api/v1/team-access/${id}/role`, {
    method: "PATCH",
    token,
    body: { role },
  });
}

/** Removes the person's access right away. */
export function revokeTeamMember(token: string, id: string): Promise<ApiResult<null>> {
  return api<null>(`/api/v1/team-access/${id}`, { method: "DELETE", token });
}

/** An admin removes the owner. The first admin in the team list becomes the
 *  new owner; if that's the caller, their team session has ended. */
export function removeOwner(
  token: string,
): Promise<ApiResult<{ new_owner_email: string; you_are_new_owner: boolean }>> {
  return api("/api/v1/team-access/remove-owner", { method: "POST", token });
}
