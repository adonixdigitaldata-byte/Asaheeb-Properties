export interface ProjectImage {
  url: string;
  captionEn?: string;
  captionAr?: string;
}

export interface Landmark {
  nameEn: string;
  nameAr: string;
  distEn: string;
  distAr: string;
}

export interface ProjectDiscountOffer {
  is_active: boolean;
  title_en: string;
  title_ar: string;
  discount_type?: "PERCENTAGE" | "FIXED_AMOUNT" | "CUSTOM_TEXT";
  discount_value?: number | null;
  discount_badge_en?: string | null;
  discount_badge_ar?: string | null;
  applies_to?: "ALL_UNITS" | "SPECIFIC_UNITS";
  applicable_units_en?: string | null;
  applicable_units_ar?: string | null;
  original_price_en?: string | null;
  original_price_ar?: string | null;
  discounted_price_en?: string | null;
  discounted_price_ar?: string | null;
  valid_until?: string | null; // e.g. "2026-09-30T23:59:59Z"
  show_countdown?: boolean;
  terms_note_en?: string | null;
  terms_note_ar?: string | null;
}

export interface Amenity {
  badge: string;
  titleEn: string;
  titleAr: string;
  descEn: string;
  descAr: string;
}

export interface FloorPlanItem {
  url: string;
  captionEn?: string;
  captionAr?: string;
  modelEn?: string;
  modelAr?: string;
  category?: "studio" | "1_bed" | "2_bed" | "3_bed" | "4_bed" | "duplex" | "penthouse" | "townhouse" | string;
  categoryEn?: string;
  categoryAr?: string;
  areaSqm?: number | string;
  bedrooms?: number | string;
  bathrooms?: number | string;
  featuresEn?: string[];
  featuresAr?: string[];
  startingPriceEn?: string;
  startingPriceAr?: string;
  starting_price?: string | number;
  starting_price_en?: string;
  starting_price_ar?: string;
  startingPrice?: string | number;
  sortOrder?: number;
}

export interface PaymentMilestone {
  stageNumber?: string;
  percentage?: string;
  titleEn?: string;
  titleAr?: string;
  descEn?: string;
  descAr?: string;
  url?: string;
}

export interface PaymentPlanImage {
  url: string;
  titleEn?: string;
  titleAr?: string;
  captionEn?: string;
  captionAr?: string;
  sortOrder?: number;
}

export interface Project {
  id: string; // Slug used for URL (e.g. "suhail-compound")
  name_en: string;
  name_ar: string;
  developer_en?: string;
  developer_ar?: string;
  city_en: string;
  city_ar: string;
  district_en: string;
  district_ar: string;
  starting_price_en?: string;
  starting_price_ar?: string;
  price_range_en?: string;
  price_range_ar?: string;
  size_en?: string;
  size_ar?: string;
  type_en?: string; // e.g. "Residential", "Commercial"
  type_ar?: string;
  status_en?: string; // e.g. "Off-Plan", "Under Construction", "Ready"
  status_ar?: string;
  expected_delivery_en?: string;
  expected_delivery_ar?: string;
  units_count_en?: string;
  units_count_ar?: string;
  floors_en?: string;
  floors_ar?: string;
  overview_en?: string;
  overview_ar?: string;
  highlights_en?: string[];
  highlights_ar?: string[];
  images?: ProjectImage[];
  video_url?: string;
  video_items?: Array<{ url: string; titleEn?: string; titleAr?: string }>;
  payment_terms_en?: string;
  payment_terms_ar?: string;
  payment_milestones?: PaymentMilestone[];
  payment_plan_images?: PaymentPlanImage[];
  floor_plans?: FloorPlanItem[];
  brochure_url_en?: string;
  brochure_url_ar?: string;
  map_embed_url?: string;
  google_maps_url?: string;
  landmarks?: Landmark[];
  amenities?: Amenity[];
  brochure_url?: string;
  brochure_size_en?: string;
  brochure_size_ar?: string;
  discount_offer?: ProjectDiscountOffer | null;
  discountOffer?: ProjectDiscountOffer | null;
  ai_agent_enabled?: boolean;
  ai_agent_name_en?: string;
  ai_agent_name_ar?: string;
  ai_agent_welcome_en?: string;
  ai_agent_welcome_ar?: string;
  ai_agent_custom_instructions?: string;
  foreign_eligibility?: "ELIGIBLE" | "LEASEHOLD" | "ELIGIBLE_MUSLIMS_ONLY" | "NOT_ELIGIBLE" | "REQUIRES_PREMIUM_RESIDENCY" | string;
  foreign_eligibility_en?: string;
  foreign_eligibility_ar?: string;
  is_published: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface BlogSection {
  heading: string;
  body: string;
  highlights?: string[];
}

export interface BlogStatBox {
  val: string;
  labelEn: string;
  labelAr: string;
}

export interface Blog {
  id: string; // Slug used for URL (e.g. "saudi-real-estate-investment-guide")
  category: "guide" | "market" | "lifestyle" | "legal" | string;
  category_en: string;
  category_ar: string;
  accent?: string; // Hex color (e.g. "#B8873B", "#7C3AED")
  date_en?: string;
  date_ar?: string;
  read_time_en?: string;
  read_time_ar?: string;
  author_en?: string;
  author_ar?: string;
  title_en: string;
  title_ar: string;
  excerpt_en?: string;
  excerpt_ar?: string;
  summary_en?: string[];
  summary_ar?: string[];
  sections_en?: BlogSection[];
  sections_ar?: BlogSection[];
  stat_box?: BlogStatBox[];
  quote_en?: string;
  quote_ar?: string;
  cover_image_url?: string;
  cover_image_alt_en?: string;
  cover_image_alt_ar?: string;
  seo_title_en?: string;
  seo_title_ar?: string;
  meta_description_en?: string;
  meta_description_ar?: string;
  focus_keyword_en?: string;
  focus_keyword_ar?: string;
  secondary_keywords_en?: string[];
  secondary_keywords_ar?: string[];
  seo_review_status?: "NEEDS_REVIEW" | "IN_PROGRESS" | "OPTIMIZED" | "NEEDS_UPDATE" | string;
  seo_reviewed_at?: string;
  featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface WebsiteInquiryPayload {
  name: string;
  phone: string;
  email?: string;
  city?: string;
  property_id?: string; // e.g. "shurfah"
  interest?: string; // e.g. "Shurfah (شرفة)" or "Apartments"
  budget?: string; // e.g. "Under SAR 500K"
  budget_tier?: string;
  investment_purpose?: "End Use" | "Investment" | string;
  planning_timeline?: "Immediately" | "Within a Month" | "1 to 3 Months" | "> 3 Months" | string;
  message?: string;
  source?:
    | "WEBSITE_FORM"
    | "PROPERTY_INQUIRY"
    | "BROCHURE_DOWNLOAD"
    | "EOI_FORM"
    | "WHATSAPP"
    | "PROPERTY_AI_AGENT"
    | "MORTGAGE_CALCULATOR"
    | "mortgage_calculator_page"
    | string;
  form_type?: string;
  notes?: string;
  skipEmail?: boolean;
}

export type LeadSubmissionPayload = WebsiteInquiryPayload;

export interface ProjectDetail {
  id: string;
  nameEn: string;
  nameAr: string;
  developerEn?: string;
  developerAr?: string;
  cityEn: string;
  cityAr: string;
  districtEn: string;
  districtAr: string;
  startingPriceEn: string;
  startingPriceAr: string;
  priceRangeEn: string;
  priceRangeAr: string;
  sizeEn: string;
  sizeAr: string;
  typeEn: string;
  typeAr: string;
  statusEn: string;
  statusAr: string;
  expectedDeliveryEn?: string;
  expectedDeliveryAr?: string;
  unitsCountEn?: string;
  unitsCountAr?: string;
  floorsEn?: string;
  floorsAr?: string;
  overviewEn: string;
  overviewAr: string;
  highlightsEn: string[];
  highlightsAr: string[];
  images: ProjectImage[];
  videoUrl?: string;
  videoItems?: Array<{ url: string; titleEn?: string; titleAr?: string }>;
  paymentTermsEn?: string;
  paymentTermsAr?: string;
  paymentMilestones?: PaymentMilestone[];
  payment_milestones?: PaymentMilestone[];
  paymentPlanImages?: PaymentPlanImage[];
  payment_plan_images?: PaymentPlanImage[];
  floorPlans?: FloorPlanItem[];
  floor_plans?: FloorPlanItem[];
  brochureUrlEn?: string;
  brochureUrlAr?: string;
  mapEmbedUrl?: string;
  googleMapsUrl?: string;
  landmarks: Landmark[];
  amenities: Amenity[];
  brochureUrl?: string;
  brochureSizeEn?: string;
  brochureSizeAr?: string;
  discountOffer?: ProjectDiscountOffer | null;
  discount_offer?: ProjectDiscountOffer | null;
  ai_agent_enabled?: boolean;
  ai_agent_name_en?: string;
  ai_agent_name_ar?: string;
  ai_agent_welcome_en?: string;
  ai_agent_welcome_ar?: string;
  ai_agent_custom_instructions?: string;
  foreign_eligibility?: "ELIGIBLE" | "LEASEHOLD" | "ELIGIBLE_MUSLIMS_ONLY" | "NOT_ELIGIBLE" | "REQUIRES_PREMIUM_RESIDENCY" | string;
  foreign_eligibility_en?: string;
  foreign_eligibility_ar?: string;
}

export interface PostMetadata {
  id: string;
  category: string;
  categoryEn: string;
  categoryAr: string;
  titleEn: string;
  titleAr: string;
  excerptEn: string;
  excerptAr: string;
  date: string;
  dateAr: string;
  readTime: string;
  readTimeAr: string;
  accent: string;
  featured: boolean;
}

export interface BlogDetail {
  id: string;
  categoryEn: string;
  categoryAr: string;
  accent: string;
  dateEn: string;
  dateAr: string;
  readTimeEn: string;
  readTimeAr: string;
  authorEn: string;
  authorAr: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string[];
  summaryAr: string[];
  sectionsEn: BlogSection[];
  sectionsAr: BlogSection[];
  statBox?: BlogStatBox[];
  quoteEn?: string;
  quoteAr?: string;
  coverImageUrl?: string;
  coverImageAltEn?: string;
  coverImageAltAr?: string;
  seoTitleEn?: string;
  seoTitleAr?: string;
  metaDescriptionEn?: string;
  metaDescriptionAr?: string;
  focusKeywordEn?: string;
  focusKeywordAr?: string;
  secondaryKeywordsEn?: string[];
  secondaryKeywordsAr?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface NewsletterSubscriber {
  id?: string;
  email: string;
  source?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface MarketingPopup {
  id: string;
  is_active: boolean;
  title_en: string;
  title_ar: string;
  subtitle_en?: string;
  subtitle_ar?: string;
  badge_en?: string;
  badge_ar?: string;
  image_url: string;
  target_url: string;
  cta_text_en?: string;
  cta_text_ar?: string;
  auto_dismiss_seconds?: number;
  sort_order?: number;
  frequency?: "ONCE_PER_SESSION" | "ALWAYS" | "ONCE_PER_DAY";
  created_at?: string;
  updated_at?: string;
}

