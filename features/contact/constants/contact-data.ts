import {
  Mail,
  Phone,
  MapPin,
  Package,
  CreditCard,
  ShoppingBag,
  Store,
  ShieldCheck,
  MessageCircle,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";

export interface ContactItem {
  icon: LucideIcon;
  title: string;
  value: string;
  description: string;
  href: string;
}

export interface SupportTopic {
  icon: LucideIcon;
  title: string;
  description: string;
}

export interface TrustItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

export const CONTACT_INFO: ContactItem[] = [
  {
    icon: Mail,
    title: "Email Us",
    value: "andrewsampadu9@gmail.com",
    description: "Send us an email anytime.",
    href: "mailto:andrewsampadu9@gmail.com",
  },
  {
    icon: Phone,
    title: "Call Us",
    value: "+233 531 467 213",
    description: "Mon–Fri, 9am–6pm GMT",
    href: "tel:+233531467213",
  },
  {
    icon: MapPin,
    title: "Visit Us",
    value: "MacCarthy Hill, 10th avenue",
    description: "Accra, Ghana",
    href: "#",
  },
];

export const SUPPORT_TOPICS: SupportTopic[] = [
  {
    icon: Package,
    title: "Order & Delivery",
    description: "Track orders and resolve delivery issues.",
  },
  {
    icon: CreditCard,
    title: "Payments & Refunds",
    description: "Get help with payments and refunds.",
  },
  {
    icon: ShoppingBag,
    title: "Product Questions",
    description: "Ask about products before purchasing.",
  },
  {
    icon: Store,
    title: "Seller Support",
    description: "Get assistance with selling on Shoply.",
  },
];

export const TRUST_ITEMS: TrustItem[] = [
  {
    icon: ShieldCheck,
    title: "Your Trust Matters",
    description:
      "We aim to make every interaction with Shoply helpful and reliable.",
  },
  {
    icon: MessageCircle,
    title: "Helpful Support",
    description: "We want to help you find answers to your shopping questions.",
  },
  {
    icon: RotateCcw,
    title: "We're Listening",
    description: "Your questions and feedback help us improve your experience.",
  },
];
