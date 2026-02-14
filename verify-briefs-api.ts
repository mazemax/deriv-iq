
// import fetch from 'node-fetch' // Using native fetch

async function checkBriefs() {
    try {
        const response = await fetch('http://localhost:3000/api/briefs', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
        })

        if (!response.ok) {
            console.error('API Error:', response.status, response.statusText)
            const text = await response.text()
            console.error('Body:', text)
            return
        }

        const data = await response.json()
        console.log('Briefs Count:', Array.isArray(data) ? data.length : 'Not an array')
        if (Array.isArray(data) && data.length > 0) {
            console.log('Sample Brief:', JSON.stringify(data[0], null, 2))
        }
    } catch (error) {
        console.error('Fetch failed:', error)
    }
}

checkBriefs()
