'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface ParticlesProps {
  className?: string
  quantity?: number
  color?: string
  size?: number
  speed?: number
  staticity?: number
  vx?: number
  vy?: number
}

interface Particle {
  x: number
  y: number
  translateX: number
  translateY: number
  size: number
  alpha: number
  targetAlpha: number
  dx: number
  dy: number
  magnetism: number
}

export function Particles({
  className,
  quantity = 80,
  color = 'var(--primary)',
  size = 1.2,
  speed = 0.3,
  staticity = 50,
  vx = 0,
  vy = -0.1,
}: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  const context = useRef<CanvasRenderingContext2D | null>(null)
  const particles = useRef<Particle[]>([])
  const mouse = useRef<{ x: number; y: number }>({ x: 0, y: 0 })
  const canvasSize = useRef<{ w: number; h: number }>({ w: 0, h: 0 })
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio : 1
  const rafRef = useRef<number>(0)
  const [resolvedColor, setResolvedColor] = useState('100, 100, 255')

  // Resolve CSS variable color to RGB
  useEffect(() => {
    const resolveColor = () => {
      const el = document.createElement('div')
      el.style.color = color
      el.style.display = 'none'
      document.body.appendChild(el)
      const computed = getComputedStyle(el).color
      document.body.removeChild(el)

      const match = computed.match(/(\d+),\s*(\d+),\s*(\d+)/)
      if (match) {
        setResolvedColor(`${match[1]}, ${match[2]}, ${match[3]}`)
      }
    }
    resolveColor()

    // Re-resolve on theme change
    const observer = new MutationObserver(resolveColor)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    return () => observer.disconnect()
  }, [color])

  const createParticle = useCallback((): Particle => {
    const { w, h } = canvasSize.current
    return {
      x: Math.random() * w,
      y: Math.random() * h,
      translateX: 0,
      translateY: 0,
      size: Math.random() * size + 0.5,
      alpha: 0,
      targetAlpha: parseFloat((Math.random() * 0.6 + 0.1).toFixed(1)),
      dx: (Math.random() - 0.5) * speed,
      dy: (Math.random() - 0.5) * speed,
      magnetism: 0.1 + Math.random() * 4,
    }
  }, [size, speed])

  const drawParticle = useCallback(
    (particle: Particle) => {
      if (!context.current) return
      const { x, y, translateX, translateY, size: s, alpha } = particle
      context.current.translate(translateX, translateY)
      context.current.beginPath()
      context.current.arc(x, y, s, 0, 2 * Math.PI)
      context.current.fillStyle = `rgba(${resolvedColor}, ${alpha})`
      context.current.fill()
      context.current.setTransform(dpr, 0, 0, dpr, 0, 0)
    },
    [resolvedColor, dpr],
  )

  const resizeCanvas = useCallback(() => {
    if (!canvasContainerRef.current || !canvasRef.current || !context.current)
      return
    canvasSize.current.w = canvasContainerRef.current.offsetWidth
    canvasSize.current.h = canvasContainerRef.current.offsetHeight
    canvasRef.current.width = canvasSize.current.w * dpr
    canvasRef.current.height = canvasSize.current.h * dpr
    canvasRef.current.style.width = `${canvasSize.current.w}px`
    canvasRef.current.style.height = `${canvasSize.current.h}px`
    context.current.setTransform(dpr, 0, 0, dpr, 0, 0)
  }, [dpr])

  const initParticles = useCallback(() => {
    // Reduce on mobile
    const isMobile =
      typeof window !== 'undefined' && window.innerWidth < 768
    const count = isMobile ? Math.min(quantity, 30) : quantity
    particles.current = Array.from({ length: count }, createParticle)
  }, [quantity, createParticle])

  const animate = useCallback(() => {
    if (!context.current) return
    context.current.clearRect(
      0,
      0,
      canvasSize.current.w,
      canvasSize.current.h,
    )
    particles.current.forEach((particle, i) => {
      // Approach target alpha
      const edge = [
        particle.x + particle.translateX - particle.size,
        canvasSize.current.w - particle.x - particle.translateX - particle.size,
        particle.y + particle.translateY - particle.size,
        canvasSize.current.h -
          particle.y -
          particle.translateY -
          particle.size,
      ]
      const closestEdge = Math.min(...edge)
      const remapClosestEdge = closestEdge / 20
      if (remapClosestEdge > 1) {
        if (particle.alpha < particle.targetAlpha) {
          particle.alpha += 0.02
        }
      } else {
        particle.alpha = particle.targetAlpha * remapClosestEdge
      }

      // Mouse repulsion
      particle.translateX +=
        (mouse.current.x / (staticity / particle.magnetism) -
          particle.translateX) /
        staticity
      particle.translateY +=
        (mouse.current.y / (staticity / particle.magnetism) -
          particle.translateY) /
        staticity

      // Movement
      particle.x += particle.dx + vx
      particle.y += particle.dy + vy

      // Wrap
      if (
        particle.x < -particle.size ||
        particle.x > canvasSize.current.w + particle.size ||
        particle.y < -particle.size ||
        particle.y > canvasSize.current.h + particle.size
      ) {
        particle.x = Math.random() * canvasSize.current.w
        particle.y = Math.random() * canvasSize.current.h
        particle.translateX = 0
        particle.translateY = 0
        particle.alpha = 0
      }

      drawParticle(particle)
    })
    rafRef.current = requestAnimationFrame(animate)
  }, [drawParticle, staticity, vx, vy])

  useEffect(() => {
    if (!canvasRef.current) return
    context.current = canvasRef.current.getContext('2d')
    resizeCanvas()
    initParticles()
    animate()

    const handleResize = () => {
      resizeCanvas()
      initParticles()
    }
    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasContainerRef.current) return
      const rect = canvasContainerRef.current.getBoundingClientRect()
      const { w, h } = canvasSize.current
      const x = e.clientX - rect.left - w / 2
      const y = e.clientY - rect.top - h / 2
      mouse.current = { x, y }
    }

    window.addEventListener('resize', handleResize)
    window.addEventListener('mousemove', handleMouseMove)

    // Intersection observer to pause when off-screen
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!rafRef.current) animate()
        } else {
          cancelAnimationFrame(rafRef.current)
          rafRef.current = 0
        }
      },
      { threshold: 0 },
    )
    if (canvasContainerRef.current) observer.observe(canvasContainerRef.current)

    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('mousemove', handleMouseMove)
      observer.disconnect()
    }
  }, [resizeCanvas, initParticles, animate])

  return (
    <div
      ref={canvasContainerRef}
      className={cn('pointer-events-none absolute inset-0', className)}
      aria-hidden
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  )
}
