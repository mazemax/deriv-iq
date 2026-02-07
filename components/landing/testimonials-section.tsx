'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Quote, ChevronLeft, ChevronRight } from 'lucide-react'
import { FadeIn } from './motion'

export function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [direction, setDirection] = useState(0)

  const testimonials = [
    {
      quote: "DerivIQ's AI copilot helped me identify patterns I never noticed before. My win rate increased by 40% in just 2 months.",
      author: 'Sarah Chen',
      role: 'Day Trader',
      avatar: 'SC',
      result: '+40% Win Rate',
    },
    {
      quote: "The behavioral insights feature is a game-changer. It keeps me disciplined and prevents emotional trading. Best investment I've made.",
      author: 'Michael Rodriguez',
      role: 'Swing Trader',
      avatar: 'MR',
      result: '+$125K Profit',
    },
    {
      quote: "As a beginner, I was overwhelmed. DerivIQ's guided approach and real-time coaching made me confident within weeks.",
      author: 'Emma Thompson',
      role: 'Beginner Trader',
      avatar: 'ET',
      result: '95% Success Rate',
    },
    {
      quote: "The options analytics and Greeks tracking are incredibly detailed. Finally, a platform that matches my professional needs.",
      author: 'David Park',
      role: 'Options Pro',
      avatar: 'DP',
      result: '+$250K YTD',
    },
  ]

  const nextTestimonial = () => {
    setDirection(1)
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setDirection(-1)
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  // Auto-rotate every 5 seconds
  useEffect(() => {
    const timer = setInterval(nextTestimonial, 5000)
    return () => clearInterval(timer)
  }, [])

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
  }

  return (
    <section className="py-20 md:py-32 bg-muted/30">
      <div className="container px-4 max-w-7xl mx-auto">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Trusted by Traders Worldwide
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real stories from traders who transformed their trading with DerivIQ
          </p>
        </FadeIn>

        <div className="max-w-4xl mx-auto">
          <div className="relative">
            {/* Testimonial Card */}
            <div className="relative min-h-[400px] md:min-h-[350px]">
              <AnimatePresence initial={false} custom={direction} mode="wait">
                <motion.div
                  key={currentIndex}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    x: { type: 'spring', stiffness: 300, damping: 30 },
                    opacity: { duration: 0.2 },
                  }}
                  className="absolute inset-0"
                >
                  <div className="bg-card border-2 border-border rounded-2xl p-8 md:p-12 shadow-xl">
                    {/* Quote Icon */}
                    <div className="mb-6 flex justify-center">
                      <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                        <Quote className="h-8 w-8 text-primary" />
                      </div>
                    </div>

                    {/* Quote */}
                    <blockquote className="text-xl md:text-2xl font-medium text-center mb-8 leading-relaxed">
                      "{testimonials[currentIndex].quote}"
                    </blockquote>

                    {/* Author Info */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                      <div className="flex items-center gap-4">
                        {/* Avatar */}
                        <div className="h-14 w-14 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-primary-foreground font-bold text-lg">
                          {testimonials[currentIndex].avatar}
                        </div>

                        {/* Name & Role */}
                        <div className="text-center sm:text-left">
                          <div className="font-semibold text-lg">
                            {testimonials[currentIndex].author}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {testimonials[currentIndex].role}
                          </div>
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="hidden sm:block h-12 w-px bg-border" />

                      {/* Result Badge */}
                      <div className="px-4 py-2 rounded-full bg-success/10 border border-success/20 text-success font-semibold">
                        {testimonials[currentIndex].result}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={prevTestimonial}
                className="h-12 w-12 rounded-full bg-card border-2 border-border hover:border-primary/50 flex items-center justify-center transition-all hover:scale-110"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {/* Dots Indicator */}
              <div className="flex items-center gap-2">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setDirection(index > currentIndex ? 1 : -1)
                      setCurrentIndex(index)
                    }}
                    className={`h-2 rounded-full transition-all ${
                      index === currentIndex
                        ? 'w-8 bg-primary'
                        : 'w-2 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                    }`}
                    aria-label={`Go to testimonial ${index + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={nextTestimonial}
                className="h-12 w-12 rounded-full bg-card border-2 border-border hover:border-primary/50 flex items-center justify-center transition-all hover:scale-110"
                aria-label="Next testimonial"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
