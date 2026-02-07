'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, CheckCircle2 } from 'lucide-react'
import { RiskGauge } from './risk-gauge'
import { Confetti } from './confetti'
import { TooltipInfo } from './tooltip-info'

export function TradeEntry() {
  const [formData, setFormData] = useState({
    symbol: '',
    type: 'CALL',
    action: 'BUY',
    strikePrice: '',
    premium: '',
    quantity: '1',
    expirationDate: '',
  })
  const [riskAssessment, setRiskAssessment] = useState<'low' | 'medium' | 'high' | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [step, setStep] = useState<1 | 2 | 3>(1)

  const calculateMaxRisk = () => {
    const premium = parseFloat(formData.premium) || 0
    const quantity = parseInt(formData.quantity) || 0
    return premium * quantity * 100
  }

  const calculateBreakeven = () => {
    const strike = parseFloat(formData.strikePrice) || 0
    const premium = parseFloat(formData.premium) || 0
    if (formData.type === 'CALL') {
      return strike + premium
    } else {
      return strike - premium
    }
  }

  const getPlainEnglishPreview = () => {
    if (!formData.symbol || !formData.strikePrice || !formData.premium || !formData.quantity) {
      return null
    }

    const action = formData.action === 'BUY' ? 'buying' : 'selling'
    const type = formData.type === 'CALL' ? 'Call' : 'Put'
    const quantity = formData.quantity
    const symbol = formData.symbol
    const strike = parseFloat(formData.strikePrice)
    const breakeven = calculateBreakeven()
    const maxRisk = calculateMaxRisk()

    if (formData.type === 'CALL' && formData.action === 'BUY') {
      return `You are ${action} ${quantity} ${type} option${parseInt(quantity) > 1 ? 's' : ''} on ${symbol} at $${strike} strike. You profit if ${symbol} goes above $${breakeven.toFixed(2)} by expiration. Max risk: $${maxRisk.toFixed(2)} 📊`
    } else if (formData.type === 'PUT' && formData.action === 'BUY') {
      return `You are ${action} ${quantity} ${type} option${parseInt(quantity) > 1 ? 's' : ''} on ${symbol} at $${strike} strike. You profit if ${symbol} goes below $${breakeven.toFixed(2)} by expiration. Max risk: $${maxRisk.toFixed(2)} 📊`
    }

    return `You are ${action} ${quantity} ${type} option${parseInt(quantity) > 1 ? 's' : ''} on ${symbol} at $${strike} strike. Max risk: $${maxRisk.toFixed(2)}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)

    setTimeout(() => {
      const randomRisk = Math.random()
      if (randomRisk < 0.3) setRiskAssessment('low')
      else if (randomRisk < 0.7) setRiskAssessment('medium')
      else setRiskAssessment('high')
    }, 500)

    try {
      const response = await fetch('/api/trades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setSuccess(true)
        setShowConfetti(true)
        setTimeout(() => {
          setFormData({
            symbol: '',
            type: 'CALL',
            action: 'BUY',
            strikePrice: '',
            premium: '',
            quantity: '1',
            expirationDate: '',
          })
          setRiskAssessment(null)
          setSuccess(false)
          setStep(1)
        }, 3000)
      }
    } catch (error) {
      console.error('[v0] Error submitting trade:', error)
    } finally {
      setLoading(false)
    }
  }

  const canProceedToStep2 = formData.symbol.trim() !== ''
  const canProceedToStep3 = canProceedToStep2 && formData.strikePrice && formData.premium && formData.quantity && formData.expirationDate

  return (
    <>
      <Confetti trigger={showConfetti} onComplete={() => setShowConfetti(false)} />
      <Card className="h-full flex flex-col">
        <CardHeader>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-secondary-foreground" />
            </div>
            <div>
              <CardTitle className="text-lg">Trade Entry 🎯</CardTitle>
              <CardDescription className="text-xs">Execute options trades step by step</CardDescription>
            </div>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mt-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center flex-1">
                <motion.div
                  className={`h-2 rounded-full flex-1 ${s <= step ? 'bg-primary' : 'bg-muted'}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: s <= step ? 1 : 0 }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Symbol</span>
            <span>Options</span>
            <span>Review</span>
          </div>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto custom-scrollbar">
          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence mode="wait">
              {success && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <Alert className="border-accent bg-accent/10">
                    <CheckCircle2 className="h-4 w-4 text-accent" />
                    <AlertDescription className="text-accent flex items-center gap-2">
                      <span>Trade submitted successfully!</span>
                      <span className="text-2xl">🎉</span>
                    </AlertDescription>
                  </Alert>
                </motion.div>
              )}
            </AnimatePresence>

            {riskAssessment && !success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <RiskGauge risk={riskAssessment} />
              </motion.div>
            )}

            {/* Step 1: Symbol */}
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="symbol">Stock Symbol</Label>
                      <TooltipInfo content="Enter the ticker symbol of the stock you want to trade options on (e.g., AAPL for Apple, SPY for S&P 500)" />
                    </div>
                    <Input
                      id="symbol"
                      placeholder="e.g., AAPL, SPY, TSLA"
                      value={formData.symbol}
                      onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
                      required
                      disabled={loading}
                      className="text-lg"
                    />
                  </div>

                  <Button
                    type="button"
                    onClick={() => setStep(2)}
                    disabled={!canProceedToStep2}
                    className="w-full"
                  >
                    Next: Choose Options →
                  </Button>
                </motion.div>
              )}

              {/* Step 2: Options Details */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="type">Option Type</Label>
                        <TooltipInfo content="Call = bet the price goes UP. Put = bet the price goes DOWN" />
                      </div>
                      <Select
                        value={formData.type}
                        onValueChange={(value) => setFormData({ ...formData, type: value })}
                        disabled={loading}
                      >
                        <SelectTrigger id="type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CALL">📈 Call (Bullish)</SelectItem>
                          <SelectItem value="PUT">📉 Put (Bearish)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="action">Action</Label>
                        <TooltipInfo content="Buy = open a new position. Sell = close an existing position" />
                      </div>
                      <Select
                        value={formData.action}
                        onValueChange={(value) => setFormData({ ...formData, action: value })}
                        disabled={loading}
                      >
                        <SelectTrigger id="action">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="BUY">🟢 Buy</SelectItem>
                          <SelectItem value="SELL">🔴 Sell</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="strikePrice">Strike Price</Label>
                        <TooltipInfo content="The price at which you can buy/sell the stock if you exercise the option" />
                      </div>
                      <Input
                        id="strikePrice"
                        type="number"
                        step="0.01"
                        placeholder="150.00"
                        value={formData.strikePrice}
                        onChange={(e) => setFormData({ ...formData, strikePrice: e.target.value })}
                        required
                        disabled={loading}
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="premium">Premium</Label>
                        <TooltipInfo content="The price you pay per share for the option (multiply by 100 for total cost per contract)" />
                      </div>
                      <Input
                        id="premium"
                        type="number"
                        step="0.01"
                        placeholder="2.50"
                        value={formData.premium}
                        onChange={(e) => setFormData({ ...formData, premium: e.target.value })}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="quantity">Quantity</Label>
                        <TooltipInfo content="Number of option contracts (1 contract = 100 shares)" />
                      </div>
                      <Input
                        id="quantity"
                        type="number"
                        min="1"
                        placeholder="1"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        required
                        disabled={loading}
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <Label htmlFor="expirationDate">Expiration</Label>
                        <TooltipInfo content="The date when the option expires and becomes worthless if not exercised" />
                      </div>
                      <Input
                        id="expirationDate"
                        type="date"
                        value={formData.expirationDate}
                        onChange={(e) => setFormData({ ...formData, expirationDate: e.target.value })}
                        required
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(1)}
                      className="flex-1"
                    >
                      ← Back
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setStep(3)}
                      disabled={!canProceedToStep3}
                      className="flex-1"
                    >
                      Review Trade →
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Review & Submit */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <Alert className="border-primary/50 bg-primary/5">
                    <AlertDescription className="text-sm leading-relaxed">
                      {getPlainEnglishPreview()}
                    </AlertDescription>
                  </Alert>

                  {formData.premium && formData.quantity && (
                    <div className="p-4 bg-muted rounded-lg space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Max Risk:</span>
                        <span className="font-medium">${calculateMaxRisk().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Cost per Contract:</span>
                        <span className="font-medium">${(parseFloat(formData.premium) * 100).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Breakeven Price:</span>
                        <span className="font-medium">${calculateBreakeven().toFixed(2)}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(2)}
                      className="flex-1"
                    >
                      ← Back
                    </Button>
                    <Button
                      type="submit"
                      className={`flex-1 ${formData.action === 'BUY' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
                      disabled={loading}
                    >
                      {loading ? 'Submitting...' : `${formData.action === 'BUY' ? '🟢' : '🔴'} Submit Trade`}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </CardContent>
      </Card>
    </>
  )
}
