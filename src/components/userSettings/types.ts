export type UserProfile = {
  companyName: string;
  companyType: string;
  website: string | null;
  email: string;
  role: string;
  isActive: boolean;
  isVerified: boolean;
  hasPaidSubscription: boolean;
  subscriptionType: string | null;
  subscriptionStart: string | null;
  subscriptionEnd: string | null;
  isTrained: boolean;
  trainScore: number;
  trainUpdateCount: number;
  trainUpdateLimit: number;
  entriesStored: number;
  createdAt: string;
  updatedAt: string;
};

export type ProfileForm = {
  companyName: string;
  companyType: string;
  website: string;
};
