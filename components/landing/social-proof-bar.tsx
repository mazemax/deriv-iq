'use client'

export function SocialProofBar() {
  const partners = [
    { name: 'Bloomberg', logo: 'Bloomberg' },
    { name: 'Reuters', logo: 'Reuters' },
    { name: 'NYSE', logo: 'NYSE' },
    { name: 'CBOE', logo: 'CBOE' },
    { name: 'Nasdaq', logo: 'Nasdaq' },
    { name: 'S&P Global', logo: 'S&P Global' },
    { name: 'ICE', logo: 'ICE' },
    { name: 'CME Group', logo: 'CME Group' },
  ]

  // Duplicate the array for seamless infinite scroll
  const duplicatedPartners = [...partners, ...partners]

  return (
    <section className="py-12 border-y border-border bg-muted/30">
      <div className="container px-4 max-w-7xl mx-auto">
        <p className="text-center text-sm font-medium text-muted-foreground mb-8">
          Powered by real-time data from trusted sources
        </p>
        
        {/* Marquee Container */}
        <div className="relative overflow-hidden">
          {/* Gradient Fade Edges */}
          <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10" />
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10" />
          
          {/* Scrolling Content */}
          <div className="flex animate-marquee">
            {duplicatedPartners.map((partner, index) => (
              <div
                key={`${partner.name}-${index}`}
                className="flex-shrink-0 mx-8 flex items-center justify-center"
              >
                <div className="px-6 py-3 text-lg font-bold text-foreground/60 hover:text-foreground transition-colors whitespace-nowrap">
                  {partner.logo}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
