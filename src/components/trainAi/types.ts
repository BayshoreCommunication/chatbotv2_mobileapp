export type TrainStatus = {
  company_name: string;
  is_trained: boolean;
  quality_score: number;
  entries_stored: number;
  pages_crawled: number;
  categories: string[];
  last_updated: string | null;
  update_count: number;
  update_limit: number;
};

export type MissingInfoItem = {
  key: string;
  label: string;
};

export type CompanyProfile = {
  companyName: string;
  companyType: string;
  websiteUrl: string;
};
