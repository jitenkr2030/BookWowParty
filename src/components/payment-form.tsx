'use client'

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { 
  CreditCard, 
  Smartphone, 
  Wallet,
  CheckCircle,
  AlertCircle,
  Loader2
} from "lucide-react"

interface PaymentFormProps {
  bookingId: string
  amount: number
  isAdvance?: boolean
  onPaymentSuccess?: () => void
  onPaymentError?: (error: string) => void
}

export function PaymentForm({ 
  bookingId, 
  amount, 
  isAdvance = false, 
  onPaymentSuccess, 
  onPaymentError 
}: PaymentFormProps) {
  const [paymentMethod, setPaymentMethod] = useState("card")
  const [isProcessing, setIsProcessing] = useState(false)
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: ""
  })
  const [upiId, setUpiId] = useState("")

  const paymentMethods = [
    {
      id: "card",
      label: "Credit/Debit Card",
      icon: CreditCard,
      description: "Pay with Visa, Mastercard, Rupay"
    },
    {
      id: "upi",
      label: "UPI Payment",
      icon: Smartphone,
      description: "Pay using UPI apps"
    },
    {
      id: "wallet",
      label: "Wallet",
      icon: Wallet,
      description: "Paytm, PhonePe, Amazon Pay"
    }
  ]

  const handlePayment = async () => {
    // Validate based on payment method
    if (paymentMethod === "card") {
      if (!cardDetails.number || !cardDetails.expiry || !cardDetails.cvv || !cardDetails.name) {
        onPaymentError?.("Please fill in all card details")
        return
      }
    } else if (paymentMethod === "upi") {
      if (!upiId) {
        onPaymentError?.("Please enter your UPI ID")
        return
      }
    }

    setIsProcessing(true)

    try {
      const response = await fetch('/api/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          bookingId,
          amount,
          paymentMethod: paymentMethod.toUpperCase()
        }),
      })

      const result = await response.json()

      if (response.ok && result.success) {
        onPaymentSuccess?.()
      } else {
        onPaymentError?.(result.error || 'Payment failed')
      }
    } catch (error) {
      console.error('Payment error:', error)
      onPaymentError?.('Payment failed. Please try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = (matches && matches[0]) || ''
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(' ')
    } else {
      return v
    }
  }

  const formatExpiry = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    if (v.length >= 2) {
      return v.slice(0, 2) + '/' + v.slice(2, 4)
    }
    return v
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Payment Details</span>
          <Badge variant="outline">
            {isAdvance ? "Advance Payment" : "Full Payment"}
          </Badge>
        </CardTitle>
        <CardDescription>
          Complete your payment to confirm the booking
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Amount Summary */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-600">Amount to Pay:</span>
            <span className="text-2xl font-bold text-green-600">₹{amount.toLocaleString()}</span>
          </div>
          {isAdvance && (
            <div className="text-sm text-gray-500">
              This is a 20% advance payment to confirm your booking
            </div>
          )}
        </div>

        {/* Payment Method Selection */}
        <div>
          <Label className="text-base font-medium mb-3 block">Select Payment Method</Label>
          <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
            {paymentMethods.map((method) => {
              const Icon = method.icon
              return (
                <div key={method.id} className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                  <RadioGroupItem value={method.id} id={method.id} />
                  <Label htmlFor={method.id} className="flex items-center space-x-3 cursor-pointer flex-1">
                    <Icon className="w-5 h-5 text-gray-600" />
                    <div>
                      <div className="font-medium">{method.label}</div>
                      <div className="text-sm text-gray-500">{method.description}</div>
                    </div>
                  </Label>
                </div>
              )
            })}
          </RadioGroup>
        </div>

        {/* Payment Form Based on Method */}
        {paymentMethod === "card" && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="cardName">Cardholder Name</Label>
              <Input
                id="cardName"
                placeholder="John Doe"
                value={cardDetails.name}
                onChange={(e) => setCardDetails(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="cardNumber">Card Number</Label>
              <Input
                id="cardNumber"
                placeholder="1234 5678 9012 3456"
                value={cardDetails.number}
                onChange={(e) => setCardDetails(prev => ({ 
                  ...prev, 
                  number: formatCardNumber(e.target.value) 
                }))}
                maxLength={19}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="expiry">Expiry Date</Label>
                <Input
                  id="expiry"
                  placeholder="MM/YY"
                  value={cardDetails.expiry}
                  onChange={(e) => setCardDetails(prev => ({ 
                    ...prev, 
                    expiry: formatExpiry(e.target.value) 
                  }))}
                  maxLength={5}
                />
              </div>
              <div>
                <Label htmlFor="cvv">CVV</Label>
                <Input
                  id="cvv"
                  placeholder="123"
                  value={cardDetails.cvv}
                  onChange={(e) => setCardDetails(prev => ({ 
                    ...prev, 
                    cvv: e.target.value.replace(/\D/g, '').slice(0, 3) 
                  }))}
                  maxLength={3}
                />
              </div>
            </div>
          </div>
        )}

        {paymentMethod === "upi" && (
          <div>
            <Label htmlFor="upiId">UPI ID</Label>
            <Input
              id="upiId"
              placeholder="yourname@upi"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
            />
            <div className="text-sm text-gray-500 mt-2">
              Enter your UPI ID (e.g., johndoe@ybl or 9876543210@paytm)
            </div>
          </div>
        )}

        {paymentMethod === "wallet" && (
          <div className="text-center py-8">
            <Smartphone className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-4">
              Select your preferred wallet app on the next screen
            </p>
            <div className="flex justify-center space-x-4">
              <Badge variant="outline">Paytm</Badge>
              <Badge variant="outline">PhonePe</Badge>
              <Badge variant="outline">Amazon Pay</Badge>
            </div>
          </div>
        )}

        {/* Security Notice */}
        <div className="bg-blue-50 p-4 rounded-lg flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="text-sm text-blue-800">
            <div className="font-medium mb-1">Secure Payment</div>
            <div>Your payment information is encrypted and secure. We never store your card details.</div>
          </div>
        </div>

        {/* Pay Button */}
        <Button 
          className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
          onClick={handlePayment}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing Payment...
            </>
          ) : (
            <>
              <CheckCircle className="w-4 h-4 mr-2" />
              Pay ₹{amount.toLocaleString()}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}