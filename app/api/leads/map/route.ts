import { NextRequest, NextResponse } from 'next/server';
import { mapWebsite } from '@/lib/firecrawl-mcp';

export const runtime = 'nodejs';
export const maxDuration = 30;

/**
 * POST /api/leads/map
 * Maps a website to discover all URLs using Firecrawl MCP
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, limit = 10 } = body;

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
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

    // Ensure URL has protocol
    const fullUrl = url.startsWith('http') ? url : `https://${url}`;

    const links = await mapWebsite(fullUrl, limit);

    return NextResponse.json({
      success: true,
      url: fullUrl,
      links,
      count: links.length,
    });
  } catch (error) {
    console.error('Error in /api/leads/map:', error);
    return NextResponse.json(
      {
        error: 'Failed to map website',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
