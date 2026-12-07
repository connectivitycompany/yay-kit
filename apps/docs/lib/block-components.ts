import type { ComponentType } from "react";
import KpiRowBlock from "@/blocks/kpi-row";
import CashflowCardBlock from "@/blocks/cashflow-card";
import BudgetCardBlock from "@/blocks/budget-card";
import FunnelCardBlock from "@/blocks/funnel-card";
import TransactionsListBlock from "@/blocks/transactions-list";
import TicketPanelBlock from "@/blocks/ticket-panel";
import AgentRosterBlock from "@/blocks/agent-roster";
import PatientHeaderBlock from "@/blocks/patient-header";
import BlogCardsBlock from "@/blocks/blog-cards";
import CartBlock from "@/blocks/cart";
import ChangelogBlock from "@/blocks/changelog";
import ContactBlock from "@/blocks/contact";
import CtaBannerBlock from "@/blocks/cta-banner";
import CtaNewsletterBlock from "@/blocks/cta-newsletter";
import CtaSplitBlock from "@/blocks/cta-split";
import DashboardBlock from "@/blocks/dashboard";
import FaqBlock from "@/blocks/faq";
import FeaturesBlock from "@/blocks/features";
import FeaturesAlternatingBlock from "@/blocks/features-alternating";
import FeaturesBentoBlock from "@/blocks/features-bento";
import FooterBlock from "@/blocks/footer";
import HeroBlock from "@/blocks/hero";
import HeroAppBlock from "@/blocks/hero-app";
import HeroCenteredBlock from "@/blocks/hero-centered";
import HeroDeviceBlock from "@/blocks/hero-device";
import HeroMediaBlock from "@/blocks/hero-media";
import HeroSplitBlock from "@/blocks/hero-split";
import HoloCardsBlock from "@/blocks/holo-cards";
import LogoGridBlock from "@/blocks/logo-grid";
import LogoStripBlock from "@/blocks/logo-strip";
import MotionHeroBlock from "@/blocks/motion-hero";
import NavFloatingBlock from "@/blocks/nav-floating";
import NavMegaBlock from "@/blocks/nav-mega";
import NavMobileBlock from "@/blocks/nav-mobile";
import NotFoundBlock from "@/blocks/not-found";
import PricingBlock from "@/blocks/pricing";
import PricingCompareBlock from "@/blocks/pricing-compare";
import PricingSingleBlock from "@/blocks/pricing-single";
import PricingUsageBlock from "@/blocks/pricing-usage";
import ScrollStoryBlock from "@/blocks/scroll-story";
import SettingsBlock from "@/blocks/settings";
import SignInBlock from "@/blocks/sign-in";
import SigninMagicBlock from "@/blocks/signin-magic";
import SigninSocialBlock from "@/blocks/signin-social";
import SigninSplitBlock from "@/blocks/signin-split";
import StatsRollBlock from "@/blocks/stats-roll";
import TeamBlock from "@/blocks/team";
import TestimonialQuoteBlock from "@/blocks/testimonial-quote";
import TestimonialsBlock from "@/blocks/testimonials";
import TestimonialsMarqueeBlock from "@/blocks/testimonials-marquee";
import TestimonialsWallBlock from "@/blocks/testimonials-wall";

/** slug → the live block. Keys must match lib/blocks.ts and the file names in /blocks. */
export const blockComponents: Record<string, ComponentType> = {
  "kpi-row": KpiRowBlock,
  "cashflow-card": CashflowCardBlock,
  "budget-card": BudgetCardBlock,
  "funnel-card": FunnelCardBlock,
  "transactions-list": TransactionsListBlock,
  "ticket-panel": TicketPanelBlock,
  "agent-roster": AgentRosterBlock,
  "patient-header": PatientHeaderBlock,
  "hero": HeroBlock,
  "hero-split": HeroSplitBlock,
  "hero-centered": HeroCenteredBlock,
  "hero-app": HeroAppBlock,
  "hero-device": HeroDeviceBlock,
  "hero-media": HeroMediaBlock,
  "motion-hero": MotionHeroBlock,
  "features": FeaturesBlock,
  "features-bento": FeaturesBentoBlock,
  "features-alternating": FeaturesAlternatingBlock,
  "scroll-story": ScrollStoryBlock,
  "holo-cards": HoloCardsBlock,
  "stats-roll": StatsRollBlock,
  "pricing": PricingBlock,
  "pricing-compare": PricingCompareBlock,
  "pricing-single": PricingSingleBlock,
  "pricing-usage": PricingUsageBlock,
  "testimonials": TestimonialsBlock,
  "testimonials-wall": TestimonialsWallBlock,
  "testimonials-marquee": TestimonialsMarqueeBlock,
  "testimonial-quote": TestimonialQuoteBlock,
  "logo-grid": LogoGridBlock,
  "logo-strip": LogoStripBlock,
  "cta-banner": CtaBannerBlock,
  "cta-split": CtaSplitBlock,
  "cta-newsletter": CtaNewsletterBlock,
  "faq": FaqBlock,
  "nav-floating": NavFloatingBlock,
  "nav-mega": NavMegaBlock,
  "nav-mobile": NavMobileBlock,
  "footer": FooterBlock,
  "sign-in": SignInBlock,
  "signin-split": SigninSplitBlock,
  "signin-magic": SigninMagicBlock,
  "signin-social": SigninSocialBlock,
  "team": TeamBlock,
  "contact": ContactBlock,
  "blog-cards": BlogCardsBlock,
  "changelog": ChangelogBlock,
  "not-found": NotFoundBlock,
  "cart": CartBlock,
  "dashboard": DashboardBlock,
  "settings": SettingsBlock,
};
