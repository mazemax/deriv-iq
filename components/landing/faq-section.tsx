'use client'

import { Plus, Minus } from 'lucide-react'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { FadeIn } from './motion'

export function FAQSection() {
  const faqs = [
    {
      question: 'What is DerivIQ and how does it work?',
      answer: 'DerivIQ is an AI-powered trading platform that provides real-time market analysis, intelligent trade recommendations, and behavioral coaching. Our advanced AI analyzes market data, identifies patterns, and offers personalized insights to help you make smarter trading decisions. The platform combines GPT-4 technology with sophisticated market algorithms to deliver actionable recommendations.',
    },
    {
      question: 'Do I need trading experience to use DerivIQ?',
      answer: 'No! DerivIQ is designed for traders of all levels. Beginners benefit from guided tutorials, paper trading, and AI coaching that explains every recommendation. Experienced traders get advanced analytics, options strategies, and real-time signals. The platform adapts to your skill level and provides appropriate guidance.',
    },
    {
      question: 'How accurate are the AI trade recommendations?',
      answer: 'Our AI maintains a 95% signal accuracy rate based on validated trade recommendations over the past 12 months. However, past performance is not indicative of future results. We recommend using our recommendations as part of your overall trading strategy alongside proper risk management. The platform also provides behavioral insights to help you make disciplined decisions.',
    },
    {
      question: 'What markets and instruments can I trade?',
      answer: 'DerivIQ supports derivatives trading including options, futures, and CFDs across major markets: stocks, forex, commodities, and crypto. You can track and analyze any tradable instrument with real-time data from trusted sources like Bloomberg, Reuters, and major exchanges.',
    },
    {
      question: 'Is my data secure?',
      answer: 'Yes, security is our top priority. We use bank-level encryption (AES-256) for all data, secure HTTPS connections, and never store your trading credentials. Your data is hosted on enterprise-grade infrastructure with regular security audits. We\'re SOC 2 Type II compliant and follow strict data protection standards.',
    },
    {
      question: 'Can I connect my existing brokerage account?',
      answer: 'Yes, DerivIQ integrates with major brokers through secure API connections. You can link your account to receive real-time portfolio tracking, automated trade execution, and comprehensive analytics. We support read-only mode if you prefer manual trade execution.',
    },
    {
      question: 'What does the free plan include?',
      answer: 'The free plan includes basic market data, 10 AI recommendations per month, paper trading, educational resources, and limited access to behavioral insights. You can upgrade anytime to unlock unlimited recommendations, real-time data, advanced analytics, and priority support.',
    },
    {
      question: 'How do I cancel my subscription?',
      answer: 'You can cancel anytime from your account settings with just one click. There are no cancellation fees or hidden charges. If you cancel, you\'ll retain access until the end of your billing period. You can also pause your subscription for up to 3 months if you need a break.',
    },
  ]

  return (
    <section id="faq" className="py-20 md:py-32 scroll-mt-16">
      <div className="container px-4 max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Everything you need to know about trading with DerivIQ
          </p>
        </FadeIn>

        <FadeIn direction="up" delay={0.2} className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-card border-2 border-border rounded-xl px-6 data-[state=open]:border-primary/50 transition-all"
              >
                <AccordionTrigger className="text-left hover:no-underline py-6 [&[data-state=open]>svg]:rotate-180">
                  <div className="flex items-start gap-4 pr-4">
                    <div className="flex-shrink-0 mt-1">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Plus className="h-5 w-5 text-primary transition-transform [&[data-state=open]]:rotate-45" />
                      </div>
                    </div>
                    <span className="text-lg font-semibold">{faq.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pb-6 pl-12">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </FadeIn>

        <FadeIn delay={0.4} className="text-center mt-12">
          <p className="text-muted-foreground mb-4">Still have questions?</p>
          <a
            href="mailto:support@deriviq.com"
            className="text-primary font-medium hover:underline"
          >
            Contact our support team →
          </a>
        </FadeIn>
      </div>
    </section>
  )
}
