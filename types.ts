export enum BrandStatus {
  PROSPECT = 'Prospect',
  WARM_LEAD = 'Warm Lead',
  ACTIVE = 'Active',
  PAST_PARTNER = 'Past Partner',
}

export enum DealStatus {
  CONTACTED = 'Contacted',
  NEGOTIATING = 'Negotiating',
  SIGNED = 'Signed',
  COMPLETED = 'Completed',
  REJECTED = 'Rejected',
}

export enum DeliverableType {
  REEL = 'Reel',
  TIKTOK = 'TikTok',
  PHOTO = 'Photo',
  RAW_FOOTAGE = 'Raw Footage',
}

export enum ProductionStage {
  SCRIPTING = 'Scripting',
  FILMING = 'Filming',
  EDITING = 'Editing',
  BRAND_REVIEW = 'Brand Review',
  POSTED = 'Posted',
}

export interface Brand {
  id: string;
  name: string;
  industry: string;
  email: string;
  website: string;
  status: BrandStatus;
  pointOfContact?: {
    name: string;
    role: string;
    email: string;
  };
}

export interface Deal {
  id: string;
  brandId: string;
  status: DealStatus;
  rate: number;
  currency: string;
  deliverables: DeliverableType[];
  followUpDate: string; // ISO Date string
  createdAt: string;
}

export interface Project {
  id: string;
  dealId: string;
  stage: ProductionStage;
  hookAndScript: string;
  postDate?: string; // ISO Date string
  assetLink?: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  name: string;
  subject: string;
  body: string;
  tags: string[];
}

export interface AppState {
  brands: Brand[];
  deals: Deal[];
  projects: Project[];
  templates: Template[];
}

export type ViewState = 'dashboard' | 'brands' | 'deals' | 'production' | 'calendar' | 'resources' | 'studio' | 'financials';