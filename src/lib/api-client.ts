/**
 * Client-side API functions for the WUMIS portal
 */

interface LookupRequest {
  utility: string;
  old_code: string;
}

interface LookupResponse {
  wumis_code: string;
  utility: string;
  success: true;
}

interface ErrorResponse {
  error: string;
  message?: string;
  required?: string[];
}

/**
 * Look up a WUMIS code via the API
 */
export async function lookupWumisCode(
  utilitySlug: string,
  oldCode: string
): Promise<{ success: true; wumisCode: string } | { success: false; error: string }> {
  try {
    const response = await fetch('/api/lookup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        utility: utilitySlug,
        old_code: oldCode,
      } satisfies LookupRequest),
    });

    if (response.ok) {
      const data: LookupResponse = await response.json();
      return {
        success: true,
        wumisCode: data.wumis_code,
      };
    } else {
      const errorData: ErrorResponse = await response.json();
      return {
        success: false,
        error: errorData.message || errorData.error || 'Unknown error',
      };
    }
  } catch {
    return {
      success: false,
      error: 'Network error or server unavailable',
    };
  }
}
