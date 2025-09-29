import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { utilities, code_mappings } from "@/lib/schema";
import { eq, and } from "drizzle-orm";

// Force dynamic rendering and disable caching
export const dynamic = 'force-dynamic';
export const runtime = 'edge';

/**
 * POST /api/lookup
 * 
 * Converts legacy customer codes to WUMIS codes.
 * Uses POST to avoid leaking old_code in URL logs.
 */
export async function POST(request: NextRequest) {
  try {
    // Server-side API key check - no client key needed
    if (!process.env.AGENT_API_KEY) {
      console.error('AGENT_API_KEY not configured');
      return NextResponse.json(
        { error: 'Server configuration error' },
        { 
          status: 500,
          headers: {
            'Cache-Control': 'no-store',
          }
        }
      );
    }

    // Parse request body
    const body = await request.json().catch(() => null);
    
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: 'Invalid request body' },
        { 
          status: 400,
          headers: {
            'Cache-Control': 'no-store',
          }
        }
      );
    }

    const { utility, old_code } = body as { utility?: string; old_code?: string };

    // Validate required fields
    if (!utility || !old_code) {
      return NextResponse.json(
        { 
          error: 'Missing required fields',
          required: ['utility', 'old_code']
        },
        { 
          status: 400,
          headers: {
            'Cache-Control': 'no-store',
          }
        }
      );
    }

    // Validate field types
    if (typeof utility !== 'string' || typeof old_code !== 'string') {
      return NextResponse.json(
        { error: 'utility and old_code must be strings' },
        { 
          status: 400,
          headers: {
            'Cache-Control': 'no-store',
          }
        }
      );
    }

    // Normalize inputs as specified
    const normalizedUtilitySlug = utility.trim().toLowerCase();
    const trimmedOldCode = old_code.trim();
    if (!trimmedOldCode) {
      return NextResponse.json(
        { error: 'old_code cannot be empty' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // Step 1: Resolve utility_id
    const utilityResult = await db
      .select({ id: utilities.id })
      .from(utilities)
      .where(eq(utilities.slug, normalizedUtilitySlug))
      .limit(1);

    const utilityRow = utilityResult[0];
    if (!utilityRow) {
      return NextResponse.json(
        { 
          error: 'Code not found',
          message: 'No WUMIS code found for the provided utility and old code'
        },
        { 
          status: 404,
          headers: {
            'Cache-Control': 'no-store',
          }
        }
      );
    }

    // Step 2: Mapping lookup via composite PK
    const mappingResult = await db
      .select({ wumis_code: code_mappings.wumis_code })
      .from(code_mappings)
      .where(
        and(
          eq(code_mappings.utility_id, utilityRow.id),
          eq(code_mappings.old_code, trimmedOldCode)
        )
      )
      .limit(1);

    const mappingRow = mappingResult[0];
    if (!mappingRow) {
      return NextResponse.json(
        { 
          error: 'Code not found',
          message: 'No WUMIS code found for the provided utility and old code'
        },
        { 
          status: 404,
          headers: {
            'Cache-Control': 'no-store',
          }
        }
      );
    }

    // Success response
    return NextResponse.json(
      { 
        wumis_code: mappingRow.wumis_code,
        utility: normalizedUtilitySlug,
        success: true
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
        }
      }
    );

  } catch (error) {
    console.error('Lookup API error:', error);
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { 
        status: 500,
        headers: {
          'Cache-Control': 'no-store',
        }
      }
    );
  }
}

// Explicitly disable other HTTP methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST.' },
    { 
      status: 405,
      headers: {
        'Cache-Control': 'no-store',
        'Allow': 'POST'
      }
    }
  );
}
