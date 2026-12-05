export interface UserProfile {
  name: string;
  headline: string;
  education: string[];
  pastCompanies: string[];
  skills: string[];
  interests: string[];
  rawSummary: string;
}

export interface FounderStartup {
  id: string;
  founderName: string;
  role: string;
  company: string;
  domain: string;
  sector: string;
  stage: string;
  city: string;
  almaMater: string[];
  pastCompanies: string[];
  skills: string[];
  whatTheyBuild: string;
  recentHook: string;
  inferredEmail: string;
  verificationStatus: string;
}

export interface RankedMatch extends FounderStartup {
  score: number;
  matchReasons: string[];
  sharedSkills: string[];
  sharedAlmaMater: string[];
}

export type OutreachStatus = 'Not Contacted' | 'Drafted' | 'Test Sent' | 'Replied';

export interface OutreachRecord {
  founderId: string;
  founderName: string;
  company: string;
  toEmail: string;
  testRecipient: string;
  subject: string;
  body: string;
  status: OutreachStatus;
  updatedAt: string;
}
