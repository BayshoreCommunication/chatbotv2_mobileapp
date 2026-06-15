import { UserProfile } from "./types";

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

export const DEMO_PROFILE: UserProfile = {
  companyName: "Carter Injury Law",
  companyType: "law-firm",
  website: "https://carterinjurylaw.com",
  email: "admin@carterinjurylaw.com",
  role: "organization",
  isActive: true,
  isVerified: true,
  hasPaidSubscription: true,
  subscriptionType: "pro-monthly",
  subscriptionStart: daysAgo(58),
  subscriptionEnd: daysAgo(-32),
  isTrained: true,
  trainScore: 82.4,
  trainUpdateCount: 4,
  trainUpdateLimit: 10,
  entriesStored: 184,
  createdAt: daysAgo(180),
  updatedAt: daysAgo(3),
};
