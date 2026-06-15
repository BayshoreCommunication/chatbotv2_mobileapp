import { CompanyProfile, MissingInfoItem, TrainStatus } from "./types";

export const COMPANY_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: "tech-company", label: "Tech Company" },
  { value: "law-firm", label: "Law Firm" },
  { value: "healthcare-company", label: "Healthcare" },
  { value: "realestate-company", label: "Real Estate" },
  { value: "consultancy-company", label: "Consultancy" },
  { value: "agency-company", label: "Agency" },
  { value: "other", label: "Other" },
];

export const DEMO_PROFILE: CompanyProfile = {
  companyName: "Carter Injury Law",
  companyType: "law-firm",
  websiteUrl: "https://carterinjurylaw.com",
};

export const DEMO_STATUS: TrainStatus = {
  company_name: DEMO_PROFILE.companyName,
  is_trained: true,
  quality_score: 82.4,
  entries_stored: 184,
  pages_crawled: 27,
  categories: ["practice areas", "case results", "consultations", "faq", "contact"],
  last_updated: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  update_count: 4,
  update_limit: 10,
};

export const DEMO_MISSING_INFO: MissingInfoItem[] = [
  { key: "phone_number", label: "Office phone number" },
  { key: "opening_hours", label: "Office hours" },
];
