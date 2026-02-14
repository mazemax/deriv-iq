/**
 * Script to generate the remaining 7 infographics
 * Run: npx tsx scripts/generate-remaining-infographics.ts
 */

const API_URL = 'http://localhost:3000'

interface InfographicRequest {
  query: string
  type: 'market-move' | 'risk-analysis' | 'weekly-summary' | 'pattern-spotlight' | 'behavioural-insight'
}

// Remaining 7 infographics (excluding the 2 EUR/USD ones already generated)
const REMAINING_INFOGRAPHICS: InfographicRequest[] = [
  {
    type: 'market-move',
    query: 'Explain the recent movement in Tesla stock'
  },
  {
    type: 'weekly-summary',
    query: 'Give me a summary of the top movers in the Forex market this week'
  },
  {
    type: 'pattern-spotlight',
    query: 'Show me the current chart pattern forming in Gold (XAU/USD)'
  },
  {
    type: 'market-move',
    query: 'What happened to Apple stock price in the last 24 hours?'
  },
  {
    type: 'pattern-spotlight',
    query: 'Analyze the technical pattern in GBP/USD over the past week'
  },
  {
    type: 'weekly-summary',
    query: 'Show me the top cryptocurrency movements this week'
  },
  {
    type: 'market-move',
    query: 'Explain the Bitcoin price movement in the last 48 hours'
  },
]

async function generateInfographic(request: InfographicRequest, index: number): Promise<boolean> {
  console.log(`\n[${ index + 1}/7] Generating ${request.type} infographic...`)
  console.log(`Query: "${request.query}"`)
  
  try {
    const response = await fetch(`${API_URL}/api/info`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      const error = await response.json()
      console.error(`❌ Failed (${response.status}): ${error.error || 'Unknown error'}`)
      return false
    }

    const data = await response.json()
    console.log(`✅ Success! Image URL: ${data.imageUrl}`)
    console.log(`   Type: ${data.type}`)
    return true
  } catch (error) {
    console.error(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    return false
  }
}

async function main() {
  console.log('🎨 Generating Remaining 7 Infographics...')
  console.log(`API URL: ${API_URL}`)
  console.log('=' .repeat(60))

  let successCount = 0
  let failCount = 0

  // Generate infographics sequentially to avoid overwhelming the API
  for (let i = 0; i < REMAINING_INFOGRAPHICS.length; i++) {
    const success = await generateInfographic(REMAINING_INFOGRAPHICS[i], i)
    
    if (success) {
      successCount++
    } else {
      failCount++
    }
    
    // Wait 3 seconds between requests to avoid rate limits
    if (i < REMAINING_INFOGRAPHICS.length - 1) {
      console.log('\n⏳ Waiting 3 seconds before next request...')
      await new Promise(resolve => setTimeout(resolve, 3000))
    }
  }

  console.log('\n' + '='.repeat(60))
  console.log(`✨ Done! Generated ${successCount} infographics. ${failCount} failed.`)
  console.log(`📊 Total infographics in database: ${2 + successCount}`)
}

main().catch(console.error)
