'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, CheckCircle2, ChevronDown, ChevronUp, Shield, Calculator } from 'lucide-react'
import { RiskGauge } from './risk-gauge'
import { Confetti } from './confetti'
import { TooltipInfo } from './tooltip-info'

interface ChecklistItemProps {
  question: string
  tooltip: string
  isRedFlag?: boolean
  index: number
}

function ChecklistItem({ question, tooltip, isRedFlag, index }: ChecklistItemProps) {
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(null)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="p-4 bg-card border rounded-lg space-y-3"
    >
      <div className="flex items-start gap-2">
        <span className="text-lg shrink-0">{index + 1}.</span>
        <div className="flex-1">
          <div className="flex items-start gap-2">
            <p className="text-sm flex-1">{question}</p>
            <TooltipInfo content={tooltip} />
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          variant={answer === 'yes' ? 'default' : 'outline'}
          onClick={() => setAnswer('yes')}
          className={`flex-1 ${isRedFlag && answer === 'yes'
            ? 'border-yellow-500 bg-yellow-500/10 hover:bg-yellow-500/20'
            : answer === 'yes'
              ? 'bg-green-600 hover:bg-green-700'
              : ''
            }`}
        >
          {answer === 'yes' && '✓ '}Yes
        </Button>
        <Button
          type="button"
          size="sm"
          variant={answer === 'no' ? 'default' : 'outline'}
          onClick={() => setAnswer('no')}
          className={`flex-1 ${!isRedFlag && answer === 'no'
            ? 'border-yellow-500 bg-yellow-500/10 hover:bg-yellow-500/20'
            : isRedFlag && answer === 'no'
              ? 'bg-green-600 hover:bg-green-700'
              : ''
            }`}
        >
          {answer === 'no' && '✓ '}No
        </Button>
      </div>

      <AnimatePresence>
        {isRedFlag && answer === 'yes' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Alert className="border-yellow-500 bg-yellow-500/10">
              <AlertDescription className="text-sm text-yellow-600 dark:text-yellow-400">
                <strong>⚠️ Emotional Trading Alert:</strong> This may be a revenge or FOMO trade. Consider taking a 15-minute break before proceeding.
              </AlertDescription>
            </Alert>
          </motion.div>
        )}
        {!isRedFlag && answer === 'no' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Alert className="border-yellow-500 bg-yellow-500/10">
              <AlertDescription className="text-sm text-yellow-600 dark:text-yellow-400">
                <strong>⚠️ Caution:</strong> You may want to reconsider this trade or adjust your plan.
              </AlertDescription>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export function TradeEntry({ accountBalance: propAccountBalance, initialSymbol }: { accountBalance?: number, initialSymbol?: string }) {
  const [formData, setFormData] = useState({
    symbol: initialSymbol || '',
    type: 'CALL',
    action: 'BUY',
    strikePrice: '',
    premium: '',
    quantity: '1',
    expirationDate: '',
    stopLoss: '',
    takeProfit: '',
  })
  const [riskAssessment, setRiskAssessment] = useState<'low' | 'medium' | 'high' | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [riskMode, setRiskMode] = useState<'manual' | 'risk-based'>('manual')
  const [riskPercent, setRiskPercent] = useState('1.0')
  const [showRiskPanel, setShowRiskPanel] = useState(false)

  // Update symbol when prop changes
  useEffect(() => {
    if (initialSymbol) {
      setFormData(prev => ({ ...prev, symbol: initialSymbol }))
    }
  }, [initialSymbol])

  // Use provided account balance or default to 0
  const accountBalance = propAccountBalance || 0

  const calculateMaxRisk = () => {
    const premium = parseFloat(formData.premium) || 0
    const quantity = parseInt(formData.quantity) || 0
    return premium * quantity * 100
  }

  const calculateRiskBasedQuantity = () => {
    const riskAmount = accountBalance * (parseFloat(riskPercent) / 100)
    const stopLoss = parseFloat(formData.stopLoss) || 0
    const strikePrice = parseFloat(formData.strikePrice) || 0
    const premium = parseFloat(formData.premium) || 0

    if (!stopLoss || !strikePrice || !premium) return 0

    // Risk per contract (in dollars)
    const riskPerContract = Math.abs(strikePrice - stopLoss) * 100 + (premium * 100)

    if (riskPerContract === 0) return 0

    return Math.floor(riskAmount / riskPerContract)
  }

  const calculateRiskPercent = () => {
    const maxRisk = calculateMaxRisk()
    return (maxRisk / accountBalance) * 100
  }

  const getRiskLevel = () => {
    const riskPct = calculateRiskPercent()
    if (riskPct > 5) return 'high'
    if (riskPct > 2) return 'medium'
    return 'low'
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
      <Card className="h-full flex flex-col glass-panel">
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
            {[1, 2, 3, 4].map((s) => (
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
            <span>Checklist</span>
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

              {/* Step 2: Options Details + Risk Sizing */}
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
                        disabled={loading || riskMode === 'risk-based'}
                        className={riskMode === 'risk-based' ? 'bg-muted' : ''}
                      />
                      {riskMode === 'risk-based' && (
                        <p className="text-xs text-muted-foreground">Auto-calculated from risk %</p>
                      )}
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

                  {/* Risk-Based Sizing Panel */}
                  <motion.div
                    initial={false}
                    className="border rounded-lg overflow-hidden"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setShowRiskPanel(!showRiskPanel)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setShowRiskPanel(!showRiskPanel)
                        }
                      }}
                      className="w-full p-3 flex items-center justify-between bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer select-none"
                    >
                      <div className="flex items-center gap-2">
                        <Calculator className="h-4 w-4 text-primary" />
                        <span className="text-sm font-medium">Risk-Based Position Sizing</span>
                        <TooltipInfo content="Calculate position size based on how much you want to risk per trade" />
                      </div>
                      {showRiskPanel ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>

                    <AnimatePresence>
                      {showRiskPanel && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div className="p-4 space-y-4 bg-muted/20">
                            {/* Risk Mode Toggle */}
                            <div className="flex items-center gap-2 p-2 bg-background rounded-lg">
                              <Button
                                type="button"
                                size="sm"
                                variant={riskMode === 'manual' ? 'default' : 'ghost'}
                                onClick={() => setRiskMode('manual')}
                                className="flex-1"
                              >
                                Manual Quantity
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant={riskMode === 'risk-based' ? 'default' : 'ghost'}
                                onClick={() => setRiskMode('risk-based')}
                                className="flex-1"
                              >
                                Risk-Based
                              </Button>
                            </div>

                            {riskMode === 'risk-based' && (
                              <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="space-y-4"
                              >
                                {/* Risk Percent Input */}
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <Label>Risk per Trade</Label>
                                    <TooltipInfo content="What percentage of your account are you willing to risk on this single trade?" />
                                  </div>
                                  <div className="flex gap-2">
                                    {['0.5', '1.0', '2.0'].map((preset) => (
                                      <Button
                                        key={preset}
                                        type="button"
                                        size="sm"
                                        variant={riskPercent === preset ? 'default' : 'outline'}
                                        onClick={() => setRiskPercent(preset)}
                                        className="flex-1"
                                      >
                                        {preset}%
                                      </Button>
                                    ))}
                                    <Input
                                      type="number"
                                      step="0.1"
                                      min="0.1"
                                      max="10"
                                      value={riskPercent}
                                      onChange={(e) => setRiskPercent(e.target.value)}
                                      className="w-20"
                                      placeholder="%"
                                    />
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    Risk amount: ${(accountBalance * (parseFloat(riskPercent) / 100)).toFixed(2)}
                                  </p>
                                </div>

                                {/* Stop Loss Input */}
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <Label htmlFor="stopLoss">Stop-Loss Price</Label>
                                    <TooltipInfo content="The price at which you'll exit to limit your loss" />
                                  </div>
                                  <Input
                                    id="stopLoss"
                                    type="number"
                                    step="0.01"
                                    placeholder="145.00"
                                    value={formData.stopLoss}
                                    onChange={(e) => {
                                      setFormData({ ...formData, stopLoss: e.target.value })
                                      if (e.target.value && formData.strikePrice) {
                                        const qty = calculateRiskBasedQuantity()
                                        setFormData(prev => ({ ...prev, quantity: qty.toString() }))
                                      }
                                    }}
                                  />
                                  {formData.stopLoss && formData.strikePrice && (
                                    <p className="text-xs text-muted-foreground">
                                      Distance: ${Math.abs(parseFloat(formData.strikePrice) - parseFloat(formData.stopLoss)).toFixed(2)} from strike
                                    </p>
                                  )}
                                </div>

                                {/* Take Profit Input (Optional) */}
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <Label htmlFor="takeProfit">Take-Profit Price (Optional)</Label>
                                    <TooltipInfo content="The price at which you'll exit to lock in profits" />
                                  </div>
                                  <Input
                                    id="takeProfit"
                                    type="number"
                                    step="0.01"
                                    placeholder="160.00"
                                    value={formData.takeProfit}
                                    onChange={(e) => setFormData({ ...formData, takeProfit: e.target.value })}
                                  />
                                </div>

                                {/* Auto-Calculated Results */}
                                {formData.stopLoss && formData.strikePrice && formData.premium && (
                                  <motion.div
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="p-3 bg-primary/10 border border-primary/30 rounded-lg space-y-2"
                                  >
                                    <div className="flex items-center gap-2 mb-2">
                                      <Shield className="h-4 w-4 text-primary" />
                                      <span className="text-sm font-semibold">Calculated Position</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                      <span className="text-muted-foreground">Contracts:</span>
                                      <span className="font-bold">{calculateRiskBasedQuantity()}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                      <span className="text-muted-foreground">Max Loss at Stop:</span>
                                      <span className="font-bold text-red-500">
                                        ${((Math.abs(parseFloat(formData.strikePrice) - parseFloat(formData.stopLoss)) * 100 + parseFloat(formData.premium) * 100) * calculateRiskBasedQuantity()).toFixed(2)}
                                      </span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                      <span className="text-muted-foreground">Risk % of Account:</span>
                                      <span className="font-bold">{riskPercent}%</span>
                                    </div>
                                    <div className="mt-2 p-2 bg-background/50 rounded text-xs leading-relaxed">
                                      <strong>Formula:</strong> Risking {riskPercent}% = ${(accountBalance * (parseFloat(riskPercent) / 100)).toFixed(2)}.
                                      Each contract risks ${(Math.abs(parseFloat(formData.strikePrice) - parseFloat(formData.stopLoss)) * 100 + parseFloat(formData.premium) * 100).toFixed(2)} at your stop.
                                      Quantity = ${(accountBalance * (parseFloat(riskPercent) / 100)).toFixed(2)} ÷ ${(Math.abs(parseFloat(formData.strikePrice) - parseFloat(formData.stopLoss)) * 100 + parseFloat(formData.premium) * 100).toFixed(2)} = {calculateRiskBasedQuantity()} contracts.
                                    </div>
                                  </motion.div>
                                )}

                                {/* Guardrail Warnings */}
                                {calculateRiskPercent() > 5 && (
                                  <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                  >
                                    <Alert className="border-red-500 bg-red-500/10">
                                      <AlertDescription className="text-sm text-red-600 dark:text-red-400">
                                        <strong>⛔ High Risk Warning:</strong> This trade risks {calculateRiskPercent().toFixed(1)}% of your account, exceeding the 5% safety limit. Consider reducing position size.
                                      </AlertDescription>
                                    </Alert>
                                  </motion.div>
                                )}
                                {calculateRiskPercent() > 2 && calculateRiskPercent() <= 5 && (
                                  <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                  >
                                    <Alert className="border-yellow-500 bg-yellow-500/10">
                                      <AlertDescription className="text-sm text-yellow-600 dark:text-yellow-400">
                                        <strong>⚠️ Caution:</strong> This trade risks {calculateRiskPercent().toFixed(1)}% of your account. Recommended max is 2%.
                                      </AlertDescription>
                                    </Alert>
                                  </motion.div>
                                )}
                              </motion.div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>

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
                      Next: Checklist →
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Pre-Trade Checklist */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                    <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" />
                      Pre-Trade Checklist
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Quick mental review to avoid emotional decisions
                    </p>
                  </div>

                  {[
                    {
                      question: "Does this trade match your plan or strategy?",
                      tooltip: "Trading with a clear playbook reduces emotional decisions and improves consistency",
                      key: 'plan'
                    },
                    {
                      question: "Have you defined your entry, stop-loss, and target?",
                      tooltip: "Having clear exit points before entering helps you stay disciplined",
                      key: 'exits'
                    },
                    {
                      question: `Risk on this trade is ${calculateRiskPercent().toFixed(1)}% of your account - is that acceptable?`,
                      tooltip: "Recommended max risk per trade is 2% to preserve capital",
                      key: 'risk'
                    },
                    {
                      question: "Are you trading to recover a recent loss or out of boredom?",
                      tooltip: "Revenge trading and overtrading are common ways traders lose money",
                      key: 'emotion',
                      isRedFlag: true
                    }
                  ].map((item, index) => (
                    <ChecklistItem
                      key={item.key}
                      question={item.question}
                      tooltip={item.tooltip}
                      isRedFlag={item.isRedFlag}
                      index={index}
                    />
                  ))}

                  <div className="flex gap-2 mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(2)}
                      className="flex-1"
                    >
                      ← Back
                    </Button>
                    <Button
                      type="button"
                      onClick={() => setStep(4)}
                      className="flex-1"
                    >
                      Continue to Review →
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Review & Submit */}
              {step === 4 && (
                <motion.div
                  key="step4"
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

                  {/* Risk Summary Section */}
                  {formData.premium && formData.quantity && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-primary" />
                        <h4 className="text-sm font-semibold">Risk Summary</h4>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 bg-muted rounded-lg space-y-1">
                          <p className="text-xs text-muted-foreground">Entry Price</p>
                          <p className="text-sm font-bold">${formData.strikePrice}</p>
                        </div>
                        {formData.stopLoss && (
                          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg space-y-1">
                            <p className="text-xs text-muted-foreground">Stop-Loss</p>
                            <p className="text-sm font-bold text-red-600 dark:text-red-400">${formData.stopLoss}</p>
                          </div>
                        )}
                        {formData.takeProfit && (
                          <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg space-y-1">
                            <p className="text-xs text-muted-foreground">Take-Profit</p>
                            <p className="text-sm font-bold text-green-600 dark:text-green-400">${formData.takeProfit}</p>
                          </div>
                        )}
                        <div className="p-3 bg-muted rounded-lg space-y-1">
                          <p className="text-xs text-muted-foreground">Max Loss</p>
                          <p className="text-sm font-bold text-red-600 dark:text-red-400">
                            ${calculateMaxRisk().toFixed(2)} ({calculateRiskPercent().toFixed(1)}%)
                          </p>
                        </div>
                      </div>

                      {/* Risk/Reward Ratio Visualization */}
                      {formData.stopLoss && formData.takeProfit && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-muted-foreground">Risk/Reward Ratio</span>
                            <span className="font-medium">
                              1:{(
                                Math.abs(parseFloat(formData.takeProfit) - parseFloat(formData.strikePrice)) /
                                Math.abs(parseFloat(formData.strikePrice) - parseFloat(formData.stopLoss))
                              ).toFixed(2)}
                            </span>
                          </div>
                          <div className="h-3 bg-muted rounded-full overflow-hidden flex">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: '33%' }}
                              transition={{ duration: 0.5 }}
                              className="bg-red-500"
                              title="Risk"
                            />
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: '67%' }}
                              transition={{ duration: 0.5, delay: 0.2 }}
                              className="bg-green-500"
                              title="Reward"
                            />
                          </div>
                          <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Risk</span>
                            <span>Reward</span>
                          </div>
                        </div>
                      )}

                      {/* Portfolio Impact */}
                      <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
                        <p className="text-xs text-muted-foreground mb-1">Portfolio Impact</p>
                        <p className="text-sm leading-relaxed">
                          After this trade, <strong>{calculateRiskPercent().toFixed(1)}%</strong> of your account will be at risk.
                          {calculateRiskPercent() > 2 && (
                            <span className="text-yellow-600 dark:text-yellow-400"> This exceeds the recommended 2% maximum.</span>
                          )}
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* Original Cost Breakdown */}
                  {formData.premium && formData.quantity && (
                    <div className="p-4 bg-muted rounded-lg space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Cost per Contract:</span>
                        <span className="font-medium">${(parseFloat(formData.premium) * 100).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Breakeven Price:</span>
                        <span className="font-medium">${calculateBreakeven().toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Premium:</span>
                        <span className="font-medium">${calculateMaxRisk().toFixed(2)}</span>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep(3)}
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
