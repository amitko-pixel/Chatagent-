/**
 * Firecrawl MCP Integration for Leads Enrichment
 * This module provides integration with Firecrawl MCP server for web scraping
 * and data extraction to enrich lead information
 */

import FirecrawlApp from '@mendable/firecrawl-js';

const firecrawl = new FirecrawlApp({
  apiKey: process.env.FIRECRAWL_API_KEY || '',
});

export interface LeadData {
  company: string;
  website?: string;
  email?: string;
  phone?: string;
  industry?: string;
  location?: string;
}

export interface EnrichedLead extends LeadData {
  enrichedData?: {
    description?: string;
    technologies?: string[];
    employees?: string;
    socialMedia?: {
      linkedin?: string;
      twitter?: string;
      facebook?: string;
    };
    contactInfo?: {
      emails?: string[];
      phones?: string[];
      addresses?: string[];
    };
    metadata?: {
      title?: string;
      keywords?: string[];
      lastUpdated?: string;
    };
  };
  scrapedAt?: string;
  status: 'pending' | 'success' | 'error';
  error?: string;
}

/**
 * Scrapes a website and extracts structured data
 */
export async function scrapeWebsite(url: string): Promise<any> {
  try {
    const result = await firecrawl.scrapeUrl(url, {
      formats: ['markdown', 'html'],
      onlyMainContent: true,
    });
    return result;
  } catch (error) {
    console.error('Error scraping website:', error);
    throw error;
  }
}

/**
 * Extracts structured data from a website using LLM
 */
export async function extractStructuredData(url: string, schema: any): Promise<any> {
  try {
    const result = await firecrawl.scrapeUrl(url, {
      formats: ['extract'],
      extract: {
        schema: schema,
      },
    });
    return result;
  } catch (error) {
    console.error('Error extracting structured data:', error);
    throw error;
  }
}

/**
 * Enriches a single lead with web scraping data
 */
export async function enrichLead(lead: LeadData): Promise<EnrichedLead> {
  if (!lead.website) {
    return {
      ...lead,
      status: 'error',
      error: 'No website provided',
    };
  }

  try {
    // Ensure URL has protocol
    const url = lead.website.startsWith('http')
      ? lead.website
      : `https://${lead.website}`;

    // Define schema for structured data extraction
    const schema = {
      type: 'object',
      properties: {
        companyName: { type: 'string', description: 'The company name' },
        description: { type: 'string', description: 'Company description or tagline' },
        industry: { type: 'string', description: 'Industry or sector' },
        employees: { type: 'string', description: 'Number of employees or company size' },
        location: { type: 'string', description: 'Company location or headquarters' },
        technologies: {
          type: 'array',
          items: { type: 'string' },
          description: 'Technologies or tools mentioned on the website',
        },
        contactEmails: {
          type: 'array',
          items: { type: 'string' },
          description: 'Contact email addresses found',
        },
        contactPhones: {
          type: 'array',
          items: { type: 'string' },
          description: 'Contact phone numbers found',
        },
        socialMedia: {
          type: 'object',
          properties: {
            linkedin: { type: 'string' },
            twitter: { type: 'string' },
            facebook: { type: 'string' },
          },
          description: 'Social media links',
        },
      },
    };

    // Extract structured data
    const extracted = await extractStructuredData(url, schema);

    const enrichedData = extracted.extract || extracted.data || {};

    return {
      ...lead,
      industry: enrichedData.industry || lead.industry,
      location: enrichedData.location || lead.location,
      enrichedData: {
        description: enrichedData.description,
        technologies: enrichedData.technologies || [],
        employees: enrichedData.employees,
        socialMedia: enrichedData.socialMedia || {},
        contactInfo: {
          emails: enrichedData.contactEmails || [],
          phones: enrichedData.contactPhones || [],
          addresses: [],
        },
        metadata: {
          title: extracted.metadata?.title,
          keywords: extracted.metadata?.keywords || [],
          lastUpdated: new Date().toISOString(),
        },
      },
      scrapedAt: new Date().toISOString(),
      status: 'success',
    };
  } catch (error) {
    console.error('Error enriching lead:', error);
    return {
      ...lead,
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
      scrapedAt: new Date().toISOString(),
    };
  }
}

/**
 * Enriches multiple leads in batch
 */
export async function enrichLeadsBatch(leads: LeadData[]): Promise<EnrichedLead[]> {
  const enrichedLeads: EnrichedLead[] = [];

  for (const lead of leads) {
    const enriched = await enrichLead(lead);
    enrichedLeads.push(enriched);

    // Add small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  return enrichedLeads;
}

/**
 * Maps a website to discover all URLs
 */
export async function mapWebsite(url: string, limit: number = 10): Promise<string[]> {
  try {
    const result = await firecrawl.mapUrl(url, {
      search: '',
      limit: limit,
    });

    return result.links || [];
  } catch (error) {
    console.error('Error mapping website:', error);
    throw error;
  }
}

/**
 * Searches the web for company information
 */
export async function searchCompany(companyName: string): Promise<any[]> {
  try {
    const result = await firecrawl.search(companyName, {
      limit: 5,
    });

    return result.data || [];
  } catch (error) {
    console.error('Error searching company:', error);
    throw error;
  }
}
