import { NextRequest, NextResponse } from 'next/server';
import { searchCompany } from '@/lib/firecrawl-mcp';

export const runtime = 'nodejs';
export const maxDuration = 30;

/**
 * GET /api/leads/search?q=company+name
 * Searches for company information using Firecrawl MCP
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json(
        { error: 'Query parameter "q" is required' },
        { status: 400 }
      );
    }

    // Validate API key
    if (!process.env.FIRECRAWL_API_KEY) {
      return NextResponse.json(
        { error: 'Firecrawl API key not configured' },
        { status: 500 }
      );
    }

    const results = await searchCompany(query);

    return NextResponse.json({
      success: true,
      query,
      results,
      count: results.length,
    });
  } catch (error) {
    console.error('Error in /api/leads/search:', error);
    return NextResponse.json(
      {
        error: 'Failed to search company',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
