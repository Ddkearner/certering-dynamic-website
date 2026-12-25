export interface DishItem {
  name: string;
  description?: string;
  image?: string;
  tag?: string;
}

export interface DishCategory {
  id: string;
  name: string;
  image?: string;
  pillar?: string;
  items: DishItem[];
}

export interface EventPhoto {
  id: string;
  title: string;
  category: string;
  venue: string;
  guests: string;
  image: string;
  videoUrl?: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  location: string;
}

export interface CredentialItem {
  label: string;
  certNumber: string;
  validTill: string;
  detail: string;
  pdfUrl?: string;
}

export interface TeamStat {
  count: string;
  role: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  image: string;
  isLead?: boolean;
}

export interface HeroSlide {
  id: string;
  image: string;
  title?: string;
  subtitle?: string;
}

export interface OccasionCard {
  title: string;
  image?: string;
  subtitle?: string;
}

export interface MilestoneRibbon {
  text: string;
  variant: 'gold' | 'white' | 'muted';
}

export interface CategoryHighlight {
  countLabel: string;
  title: string;
  image?: string;
  categoryId?: string;
}

export interface VenueCard {
  name: string;
  area: string;
  phone: string;
  capacity?: string;
  image?: string;
}

export interface VenueDirectoryGroup {
  region: string;
  venues: { name: string; phone?: string }[];
}

export interface CorporateRelyItem {
  title: string;
  image?: string;
}

export interface CorporateClientLogo {
  id: string;
  name: string;
  logoUrl: string;
}

export interface PlanningStep {
  step: string;
  title: string;
  description: string;
}

export interface SiteConfig {
  manage: {
    passcode: string;
  };
  brand: {
    name: string;
    shortName: string;
    city: string;
    tagline: string;
    dietBadge: string;
    logoUrl: string;
    phone: string;
    secondaryPhone: string;
    whatsappNumber: string;
    email: string;
    address: string;
    secondaryAddress?: string;
    establishedYear: string;
    yearsCount: string;
    instagramHandle: string;
    instagramUrl?: string;
    youtubeUrl?: string;
    facebookUrl?: string;
    fssaiNumber?: string;
    gstinNumber?: string;
    udyamNumber?: string;
    menuUrl: string;
    menuCtaLabel: string;
    sheetWebhookUrl: string;
    footerQuote: string;
  };
  theme: {
    accentColor: string;
    accentHoverColor: string;
    accentTextColor: string;
    warmTintColor: string;
    inkColor: string;
  };
  seo: {
    title: string;
    description: string;
  };
  home: {
    heroHeadline: string;
    heroSubheadline: string;
    heroImage: string;
    heroSlides?: HeroSlide[];
    heroStats: { value: string; label: string }[];
    aboutEyebrow: string;
    aboutHeadingPrefix: string;
    aboutHeadingHighlight: string;
    aboutSummary: string;
    aboutImage: string;
    aboutVideoUrl: string;
    milestoneRibbons?: MilestoneRibbon[];
    menuEyebrow: string;
    menuHeadingPrefix: string;
    menuHeadingHighlight: string;
    categoryHighlights?: CategoryHighlight[];
    occasionsHeading: string;
    occasions: string[];
    occasionCards?: OccasionCard[];
    testimonialsHeading: string;
    testimonials: TestimonialItem[];
  };
  about: {
    heading: string;
    introImage?: string;
    introParagraphs: string[];
    ourServicesTitle: string;
    ourServicesText: string;
    ourMissionTitle: string;
    ourMissionText: string;
    ourValuesTitle: string;
    ourValuesText: string;
    qualityTitle: string;
    qualityText: string;
    founderQuote: string;
    founderName: string;
    founderRole: string;
    credentials: CredentialItem[];
    teamHeading: string;
    teamDescription: string;
    teamMembers?: TeamMember[];
    teamStats: TeamStat[];
  };
  foodMenu: {
    heading: string;
    subheading: string;
    plannerHeading: string;
    plannerSubheading: string;
    minPax?: number;
    locations?: string[];
    steps: PlanningStep[];
    categories: DishCategory[];
  };
  venues: {
    heading: string;
    subheading: string;
    featuredVenues: VenueCard[];
    otherVenuesGroups?: VenueDirectoryGroup[];
    citiesServed: string[];
  };
  moments: {
    heading: string;
    subheading: string;
    categories: string[];
    pageSize?: number;
    items: EventPhoto[];
  };
  corporates: {
    heading: string;
    intro: string;
    relyOnHeading: string;
    relyOnItems: string[];
    relyOnCards?: CorporateRelyItem[];
    whyHeading: string;
    whySubheading: string;
    whyPoints: string[];
    clientLogosHeading?: string;
    clientLogos?: CorporateClientLogo[];
    image: string;
  };
  contact: {
    heading: string;
    subheading: string;
    officeHours: string;
    mapEmbedUrl?: string;
    eventTypes: string[];
  };
}
