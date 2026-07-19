export type Lead = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string | null;
  session_id: string;
  is_contacted: boolean;
  // Set only once Calendly confirms a real booking (webhook-verified) — null
  // means no appointment, never a placeholder for "offered but unconfirmed".
  appointment_time: string | null;
  created_at: string;
};
