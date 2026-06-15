import { Lead } from "./types";

function daysAgo(days: number, hours = 0): string {
  return new Date(Date.now() - (days * 24 + hours) * 60 * 60 * 1000).toISOString();
}

export const DEMO_LEADS: Lead[] = [
  {
    id: "lead_001",
    name: "Sarah Johnson",
    email: "sarah.johnson@gmail.com",
    phone: "+1 (555) 234-8821",
    message: "Looking to schedule a free consultation for my car accident case.",
    session_id: "sess_8f3a21",
    created_at: daysAgo(0, 2),
  },
  {
    id: "lead_002",
    name: null,
    email: "m.chen.legal@outlook.com",
    phone: null,
    message: "What are your office hours on weekends?",
    session_id: "sess_b27c14",
    created_at: daysAgo(0, 6),
  },
  {
    id: "lead_003",
    name: "Amelia Davis",
    email: "amelia.davis88@yahoo.com",
    phone: "+1 (555) 902-1147",
    message: "I'd like more information about filing a workers' compensation claim.",
    session_id: "sess_e02bd7",
    created_at: daysAgo(1),
  },
  {
    id: "lead_004",
    name: "Priya Nair",
    email: null,
    phone: "+1 (555) 778-3320",
    message: "Can I get a callback regarding your contingency fee structure?",
    session_id: "sess_19ffa3",
    created_at: daysAgo(1, 5),
  },
  {
    id: "lead_005",
    name: "Olivia Martinez",
    email: "olivia.martinez@gmail.com",
    phone: "+1 (555) 410-6692",
    message: "Interested in scheduling a free consultation for my slip and fall case.",
    session_id: "sess_5c0a88",
    created_at: daysAgo(2),
  },
  {
    id: "lead_006",
    name: null,
    email: null,
    phone: "+1 (555) 663-2210",
    message: "Do you handle wrongful death claims?",
    session_id: "sess_44d9e0",
    created_at: daysAgo(3, 4),
  },
  {
    id: "lead_007",
    name: "Grace Thompson",
    email: "grace.t.thompson@gmail.com",
    phone: "+1 (555) 528-9904",
    message: "Requesting a follow-up on my car accident settlement.",
    session_id: "sess_d491ab",
    created_at: daysAgo(4),
  },
  {
    id: "lead_008",
    name: "Hannah Lee",
    email: "hannah.lee.22@gmail.com",
    phone: null,
    message: "Just exploring options for a medical malpractice claim.",
    session_id: "sess_2a77fe",
    created_at: daysAgo(5, 3),
  },
];
