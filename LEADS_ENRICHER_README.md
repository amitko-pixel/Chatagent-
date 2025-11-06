# Leads Enricher - Powered by Firecrawl MCP

Automatically enrich your sales leads with company data scraped from websites using Firecrawl's Model Context Protocol (MCP) server.

## What is Firecrawl MCP?

The Model Context Protocol (MCP) is an open standard that allows AI applications to seamlessly connect with external data sources and tools. Firecrawl MCP provides powerful web scraping capabilities that extract clean, structured data from any website.

## Features

- **Single Lead Enrichment**: Enrich individual leads with real-time web data
- **Batch Processing**: Upload CSV files with multiple leads for bulk enrichment
- **Structured Data Extraction**: Automatically extract:
  - Company descriptions
  - Industry information
  - Technology stack
  - Contact information (emails, phones)
  - Social media profiles (LinkedIn, Twitter, Facebook)
  - Employee count and location
- **CSV Export**: Download enriched leads as CSV for use in your CRM
- **Error Handling**: Clear status indicators for successful and failed enrichments

## How It Works

The Leads Enricher uses Firecrawl MCP to:

1. **Scrape**: Visit the company website and extract all visible content
2. **Extract**: Use AI to identify and structure relevant information using a predefined schema
3. **Enrich**: Merge the extracted data with your original lead information
4. **Export**: Download the enriched data in CSV format

### Architecture

```
Lead Input → Firecrawl MCP Server → Website Scraping → LLM Extraction → Structured Data → Enriched Lead
```

## Setup

### 1. Install Firecrawl MCP Server

```bash
npm install -g firecrawl-mcp
```

Or use it directly with npx:

```bash
env FIRECRAWL_API_KEY=fc-YOUR_KEY npx -y firecrawl-mcp
```

### 2. Get Your Firecrawl API Key

1. Sign up at [firecrawl.dev](https://firecrawl.dev)
2. Get your API key from [firecrawl.dev/app/api-keys](https://www.firecrawl.dev/app/api-keys)
3. Add it to your `.env.local` file:

```env
FIRECRAWL_API_KEY=fc-your_api_key_here
```

### 3. Configure MCP (Optional)

The application comes pre-configured with MCP settings in `mcp.config.json`:

```json
{
  "mcpServers": {
    "firecrawl-mcp": {
      "command": "npx",
      "args": ["-y", "firecrawl-mcp"],
      "env": {
        "FIRECRAWL_API_KEY": "${FIRECRAWL_API_KEY}"
      }
    }
  }
}
```

## Usage

### Web Interface

1. Navigate to [http://localhost:3000/leads](http://localhost:3000/leads)
2. Choose between:
   - **Single Lead**: Enter company name and website manually
   - **Batch Upload**: Upload a CSV file with multiple leads

### CSV Format

Your CSV file should include these columns:

```csv
company,website,email,phone,industry,location
Acme Corp,acme.com,contact@acme.com,555-0100,Technology,San Francisco
TechStart,techstart.io,hello@techstart.io,555-0200,Software,New York
```

Required columns:
- `company` - Company name
- `website` - Company website URL

Optional columns:
- `email` - Known email
- `phone` - Known phone
- `industry` - Known industry
- `location` - Known location

### API Endpoints

#### Enrich Single Lead

```bash
curl -X POST http://localhost:3000/api/leads/enrich \
  -H "Content-Type: application/json" \
  -d '{
    "lead": {
      "company": "Acme Corp",
      "website": "acme.com"
    }
  }'
```

#### Enrich Batch Leads

```bash
curl -X POST http://localhost:3000/api/leads/enrich \
  -H "Content-Type: application/json" \
  -d '{
    "batch": true,
    "leads": [
      {"company": "Acme Corp", "website": "acme.com"},
      {"company": "TechStart", "website": "techstart.io"}
    ]
  }'
```

#### Search Company

```bash
curl "http://localhost:3000/api/leads/search?q=OpenAI"
```

#### Map Website URLs

```bash
curl -X POST http://localhost:3000/api/leads/map \
  -H "Content-Type: application/json" \
  -d '{
    "url": "example.com",
    "limit": 10
  }'
```

## Advanced Features

### Using Firecrawl MCP Tools Directly

The Firecrawl MCP server provides several tools you can use:

1. **firecrawl_scrape** - Scrape a single page
2. **firecrawl_batch_scrape** - Scrape multiple URLs
3. **firecrawl_map** - Discover all URLs on a site
4. **firecrawl_search** - Search the web
5. **firecrawl_extract** - Extract structured data

### Custom Extraction Schema

You can customize the data extraction schema in `lib/firecrawl-mcp.ts`:

```typescript
const schema = {
  type: 'object',
  properties: {
    companyName: { type: 'string' },
    description: { type: 'string' },
    // Add your custom fields here
    revenue: { type: 'string', description: 'Annual revenue if mentioned' },
    fundingRound: { type: 'string', description: 'Latest funding round' },
  },
};
```

## Integration with AI Assistants

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "firecrawl-mcp": {
      "command": "npx",
      "args": ["-y", "firecrawl-mcp"],
      "env": {
        "FIRECRAWL_API_KEY": "fc-your_key"
      }
    }
  }
}
```

### Cursor IDE

Add to your Cursor settings:

```json
{
  "mcpServers": {
    "firecrawl-mcp": {
      "command": "npx",
      "args": ["-y", "firecrawl-mcp"],
      "env": {
        "FIRECRAWL_API_KEY": "fc-your_key"
      }
    }
  }
}
```

## Rate Limiting and Costs

- Firecrawl charges per page scraped
- Free tier includes 500 credits
- Each scrape operation typically costs 1-5 credits depending on the page
- Built-in delay of 1 second between batch requests to avoid rate limiting
- Monitor your usage at [firecrawl.dev/dashboard](https://firecrawl.dev/dashboard)

## Troubleshooting

### "Firecrawl API key not configured"

Make sure `FIRECRAWL_API_KEY` is set in your `.env.local` file.

### Enrichment fails for specific websites

Some websites may:
- Block automated scraping
- Have JavaScript-heavy content that's harder to extract
- Return 403/429 errors

The system will mark these leads as "error" status with details.

### Slow batch processing

Batch enrichment processes leads sequentially with a 1-second delay between requests to respect rate limits. For 100 leads, expect ~2-3 minutes.

## Example Use Cases

1. **Sales Prospecting**: Enrich a list of target companies before outreach
2. **Lead Qualification**: Automatically gather firmographic data to score leads
3. **CRM Enhancement**: Update existing CRM records with fresh company data
4. **Market Research**: Collect data about competitors or market segments
5. **Account-Based Marketing**: Deep-dive into target accounts with rich company data

## Privacy & Compliance

- Only scrapes publicly available website data
- No authentication bypass or private data access
- Respects robots.txt when configured
- Complies with web scraping best practices

## Support

For issues with:
- **Firecrawl MCP**: Visit [github.com/firecrawl/firecrawl-mcp-server](https://github.com/firecrawl/firecrawl-mcp-server)
- **This Application**: Open an issue in this repository
- **API Questions**: Check [docs.firecrawl.dev](https://docs.firecrawl.dev)

## License

MIT License - See LICENSE file for details
