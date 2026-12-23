export interface DishItem {
  name: string;
  description?: string;
  image?: string;
  tag?: string;
}

export interface DishCategory {
  id: string;
  name: string;
  items: DishItem[];
}

export interface EventPhoto {
  id: string;
  title: string;
  category: string;
  venue: string;
  guests: string;
  image: string;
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

export interface VenueCard {
  name: string;
  area: string;
  phone: string;
  capacity?: string;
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
    establishedYear: string;
    yearsCount: string;
    instagramHandle: string;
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
    heroStats: { value: string; label: string }[];
    aboutEyebrow: string;
    aboutHeadingPrefix: string;
    aboutHeadingHighlight: string;
    aboutSummary: string;
    aboutImage: string;
    aboutVideoUrl: string;
    menuEyebrow: string;
    menuHeadingPrefix: string;
    menuHeadingHighlight: string;
    occasionsHeading: string;
    occasions: string[];
    testimonialsHeading: string;
    testimonials: TestimonialItem[];
  };
  about: {
    heading: string;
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
    teamStats: TeamStat[];
  };
  foodMenu: {
    heading: string;
    subheading: string;
    plannerHeading: string;
    plannerSubheading: string;
    steps: PlanningStep[];
    categories: DishCategory[];
  };
  venues: {
    heading: string;
    subheading: string;
    featuredVenues: VenueCard[];
    citiesServed: string[];
  };
  moments: {
    heading: string;
    subheading: string;
    categories: string[];
    items: EventPhoto[];
  };
  corporates: {
    heading: string;
    intro: string;
    relyOnHeading: string;
    relyOnItems: string[];
    whyHeading: string;
    whySubheading: string;
    whyPoints: string[];
    image: string;
  };
  contact: {
    heading: string;
    subheading: string;
    officeHours: string;
    eventTypes: string[];
  };
}
