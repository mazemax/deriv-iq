
const { getAlphaVantageMCPTools } = require('./lib/mcp/alpha-vantage');
require('dotenv').config();

async function main() {
    try {
        console.log('Fetching tools...');
        const { tools, close } = await getAlphaVantageMCPTools();
        console.log('Tools found:', Object.keys(tools));
        console.log('Tool details:', JSON.stringify(tools, null, 2));
        close();
    } catch (error) {
        console.error('Error:', error);
    }
}

main();
