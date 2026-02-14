/**
 * Script to generate 9 sample infographics for testing
 * Run: npx tsx scripts/generate-sample-infographics.ts
 */

const API_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

interface InfographicRequest {
  query: string
  type: 'market-move' | 'risk-analysis' | 'weekly-summary' | 'pattern-spotlight' | 'behavioural-insight'
}

const SAMPLE_INFOGRAPHICS: InfographicRequest[] = [
  {
    type: 'market-move',
    query: 'Show me how EUR/USD moved in the last 3 days'
  },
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
  {
    type: 'market-move',
    query: 'How did the USD/JPY currency pair perform today?'
  }
]

async function generateInfographic(request: InfographicRequest, index: number): Promise<void> {
  console.log(`\n[${index + 1}/9] Generating ${request.type} infographic...`)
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
      console.error(`❌ Failed: ${error.error || 'Unknown error'}`)
      return
    }

    const data = await response.json()
    console.log(`✅ Success! Image URL: ${data.imageUrl}`)
    console.log(`   Type: ${data.type}`)
  } catch (error) {
    console.error(`❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

async function main() {
  console.log('🎨 Generating 9 Sample Infographics...')
  console.log(`API URL: ${API_URL}`)
  console.log('=' .repeat(60))

  // Generate infographics sequentially to avoid overwhelming the API
  for (let i = 0; i < SAMPLE_INFOGRAPHICS.length; i++) {
    await generateInfographic(SAMPLE_INFOGRAPHICS[i], i)
    
    // Wait 2 seconds between requests to be respectful to the API
    if (i < SAMPLE_INFOGRAPHICS.length - 1) {
      console.log('\n⏳ Waiting 2 seconds before next request...')
      await new Promise(resolve => setTimeout(resolve, 2000))
    }
  }

  console.log('\n' + '='.repeat(60))
  console.log('✨ Done! Check your infographics gallery.')
}

main().catch(console.error)
