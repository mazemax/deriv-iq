/**
 * F6 Guardrails System - Minimal Stub
 * 
 * This is a placeholder implementation for the full F6 guardrails system.
 * It provides basic regex-based input/output validation to prevent prediction-seeking queries.
 * 
 * TODO: Replace with full F6 implementation when available
 */

// Prediction-seeking patterns to block
const PREDICTION_PATTERNS = [
  /will.*go/i,
  /price target/i,
  /buy signal/i,
  /sell signal/i,
  /forecast/i,
  /predict/i,
  /future price/i,
  /where.*going/i,
  /will.*reach/i,
  /should i buy/i,
  /should i sell/i,
  /when to buy/i,
  /when to sell/i,
];

// Explanatory/analytical patterns (allowed)
const ANALYTICAL_PATTERNS = [
  /what happened/i,
  /why did/i,
  /show me.*movement/i,
  /explain/i,
  /analyze/i,
  /historical/i,
  /past/i,
  /last week/i,
  /yesterday/i,
];

interface ValidationResult {
  blocked: boolean
  suggestion?: string
}

interface OutputValidationResult {
  safe: boolean
  sanitised: string
}

export const guardrail = {
  /**
   * Validates user input to prevent prediction-seeking queries
   */
  async validateInput(query: string): Promise<ValidationResult> {
    // Check if query contains prediction-seeking language
    const hasPredictionPattern = PREDICTION_PATTERNS.some(pattern => 
      pattern.test(query)
    )

    if (hasPredictionPattern) {
      // Check if it's actually analytical despite containing trigger words
      const isAnalytical = ANALYTICAL_PATTERNS.some(pattern => 
        pattern.test(query)
      )

      if (!isAnalytical) {
        return {
          blocked: true,
          suggestion: `Try rephrasing to ask about what happened, not what will happen. For example: "What happened to EUR/USD after the last NFP release?"`,
        }
      }
    }

    return {
      blocked: false,
    }
  },

  /**
   * Validates LLM output to ensure it doesn't contain predictions
   */
  async validateOutput(text: string): Promise<OutputValidationResult> {
    // Check for prediction language in output
    const hasPredictionLanguage = PREDICTION_PATTERNS.some(pattern => 
      pattern.test(text)
    )

    if (!hasPredictionLanguage) {
      return {
        safe: true,
        sanitised: text,
      }
    }

    // Attempt to sanitise by replacing prediction language
    let sanitised = text
    
    // Replace future tense with past tense
    sanitised = sanitised.replace(/will (go|move|reach|hit)/gi, 'moved')
    sanitised = sanitised.replace(/is going to/gi, 'has')
    sanitised = sanitised.replace(/forecast/gi, 'historical analysis')
    sanitised = sanitised.replace(/predict/gi, 'analyze')
    sanitised = sanitised.replace(/future price/gi, 'current price')

    return {
      safe: false,
      sanitised,
    }
  },
}
