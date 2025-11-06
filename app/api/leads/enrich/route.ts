import { NextRequest, NextResponse } from 'next/server';
import { enrichLead, enrichLeadsBatch, LeadData } from '@/lib/firecrawl-mcp';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * POST /api/leads/enrich
 * Enriches lead(s) with web scraping data using Firecrawl MCP
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { lead, leads, batch } = body;

    // Validate API key
    if (!process.env.FIRECRAWL_API_KEY) {
      return NextResponse.json(
        { error: 'Firecrawl API key not configured' },
        { status: 500 }
      );
    }

    // Handle batch enrichment
    if (batch && Array.isArray(leads)) {
      const enrichedLeads = await enrichLeadsBatch(leads);
      return NextResponse.json({
        success: true,
        leads: enrichedLeads,
        total: enrichedLeads.length,
        successful: enrichedLeads.filter(l => l.status === 'success').length,
        failed: enrichedLeads.filter(l => l.status === 'error').length,
      });
    }

    // Handle single lead enrichment
    if (lead) {
      const enrichedLead = await enrichLead(lead);
      return NextResponse.json({
        success: enrichedLead.status === 'success',
        lead: enrichedLead,
      });
    }

    return NextResponse.json(
      { error: 'Invalid request. Provide either "lead" or "leads" with "batch: true"' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error in /api/leads/enrich:', error);
    return NextResponse.json(
      {
        error: 'Failed to enrich lead(s)',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
