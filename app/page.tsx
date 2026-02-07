'use client'

import { StickyHeader } from '@/components/landing/sticky-header'
import { HeroSection } from '@/components/landing/hero-section'
import { SocialProofBar } from '@/components/landing/social-proof-bar'
import { StatsSection } from '@/components/landing/stats-section'
import { FeaturesSection } from '@/components/landing/features-section'
import { HowItWorksSection } from '@/components/landing/how-it-works-section'
import { TraderPathSection } from '@/components/landing/trader-path-section'
import { DashboardPreviewSection } from '@/components/landing/dashboard-preview-section'
import { TestimonialsSection } from '@/components/landing/testimonials-section'
import { FAQSection } from '@/components/landing/faq-section'
import { NewsletterSection } from '@/components/landing/newsletter-section'
import { FinalCTASection } from '@/components/landing/final-cta-section'
import { FooterSection } from '@/components/landing/footer-section'

export default function Home() {
  return (
    <div className="min-h-screen">
      <StickyHeader />
      <HeroSection />
      <SocialProofBar />
      <StatsSection />
      <FeaturesSection />
      <HowItWorksSection />
      <TraderPathSection />
      <DashboardPreviewSection />
      <TestimonialsSection />
      <FAQSection />
      <NewsletterSection />
      <FinalCTASection />
      <FooterSection />
    </div>
  )
}
