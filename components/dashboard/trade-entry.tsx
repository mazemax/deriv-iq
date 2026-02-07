'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, AlertTriangle, CheckCircle, Target } from 'lucide-react'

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

  const calculateMaxRisk = () => {
    const premium = parseFloat(formData.premium) || 0
    const quantity = parseInt(formData.quantity) || 0
    return premium * quantity * 100 // Options are typically 100 shares per contract
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)

    // Simulate AI risk assessment
    setTimeout(() => {
      const randomRisk = Math.random()
      if (randomRisk < 0.3) setRiskAssessment('low')
      else if (randomRisk < 0.7) setRiskAssessment('medium')
      else setRiskAssessment('high')
    }, 1000)

    try {
      const response = await fetch('/api/trades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        setSuccess(true)
        // Reset form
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
        }, 3000)
      }
    } catch (error) {
      console.error('[v0] Error submitting trade:', error)
    } finally {
      setLoading(false)
    }
  }

  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low':
        return 'text-accent'
      case 'medium':
        return 'text-warning'
      case 'high':
        return 'text-destructive'
    }
  }

  const getRiskIcon = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'low':
        return <CheckCircle className="h-4 w-4" />
      case 'medium':
        return <Target className="h-4 w-4" />
      case 'high':
        return <AlertTriangle className="h-4 w-4" />
    }
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center">
            <TrendingUp className="h-5 w-5 text-secondary-foreground" />
          </div>
          <div>
            <CardTitle className="text-lg">Trade Entry</CardTitle>
            <CardDescription className="text-xs">Execute options trades</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          {success && (
            <Alert className="border-accent bg-accent/10">
              <CheckCircle className="h-4 w-4 text-accent" />
              <AlertDescription className="text-accent">
                Trade submitted successfully!
              </AlertDescription>
            </Alert>
          )}

          {riskAssessment && (
            <Alert className={`border-${getRiskColor(riskAssessment).replace('text-', '')}`}>
              <div className={getRiskColor(riskAssessment)}>
                {getRiskIcon(riskAssessment)}
              </div>
              <AlertDescription className={getRiskColor(riskAssessment)}>
                AI Risk Assessment: <span className="font-medium uppercase">{riskAssessment}</span>
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="symbol">Symbol</Label>
            <Input
              id="symbol"
              placeholder="e.g., AAPL, SPY, TSLA"
              value={formData.symbol}
              onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
              required
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Option Type</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
                disabled={loading}
              >
                <SelectTrigger id="type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CALL">Call</SelectItem>
                  <SelectItem value="PUT">Put</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="action">Action</Label>
              <Select
                value={formData.action}
                onValueChange={(value) => setFormData({ ...formData, action: value })}
                disabled={loading}
              >
                <SelectTrigger id="action">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BUY">Buy</SelectItem>
                  <SelectItem value="SELL">Sell</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="strikePrice">Strike Price</Label>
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
              <Label htmlFor="premium">Premium</Label>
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
              <Label htmlFor="quantity">Quantity</Label>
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
              <Label htmlFor="expirationDate">Expiration</Label>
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
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Trade'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
