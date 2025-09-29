import { eq, and } from "drizzle-orm";
import { db } from "./db";
import { utilities, code_mappings } from "./schema";
import type { Utility} from "./schema";

/**
 * Get all utilities for the dropdown selection
 */
export async function getAllUtilities(): Promise<Pick<Utility, 'slug' | 'name'>[]> {
  try {
    const result = await db
      .select({
        slug: utilities.slug,
        name: utilities.name,
      })
      .from(utilities)
      .orderBy(utilities.name);
    
    return result.map((row) => ({
      slug: row.slug.trim().toLowerCase(),
      name: row.name,
    }));
  } catch (error) {
    console.error("Error fetching utilities:", error);
    throw new Error("Failed to fetch utilities");
  }
}

/**
 * Find a utility by its slug
 */
export async function getUtilityBySlug(slug: string): Promise<Utility | null> {
  try {
    const normalizedSlug = slug.trim().toLowerCase();
    const result = await db
      .select()
      .from(utilities)
      .where(eq(utilities.slug, normalizedSlug))
      .limit(1);
    
    return result[0] || null;
  } catch (error) {
    console.error("Error fetching utility by slug:", error);
    throw new Error("Failed to fetch utility");
  }
}

/**
 * Look up a WUMIS code by utility slug and old code
 * Uses two-step keyed lookup with composite primary key for optimal performance
 */
export async function lookupWumisCode(
  utilitySlug: string, 
  oldCode: string
): Promise<string | null> {
  try {
    // Trim whitespace from the old code but preserve case and punctuation
    const trimmedOldCode = oldCode.trim();
    
    if (!trimmedOldCode) {
      return null;
    }

    // Step 1: Get utility ID by slug (normalize slug before query)
    const normalizedSlug = utilitySlug.trim().toLowerCase();
    const utilityResult = await db
      .select({ id: utilities.id })
      .from(utilities)
      .where(eq(utilities.slug, normalizedSlug))
      .limit(1);

    if (!utilityResult[0]) {
      return null; // Utility not found
    }

    const utilityId = utilityResult[0].id;

    // Step 2: Use composite primary key lookup for code mapping
    const mappingResult = await db
      .select({ wumis_code: code_mappings.wumis_code })
      .from(code_mappings)
      .where(
        and(
          eq(code_mappings.utility_id, utilityId),
          eq(code_mappings.old_code, trimmedOldCode)
        )
      )
      .limit(1);

    return mappingResult[0]?.wumis_code || null;
  } catch (error) {
    console.error("Error looking up WUMIS code:", error);
    throw new Error("Failed to lookup WUMIS code");
  }
}

/**
 * Test database connection
 */
export async function testConnection(): Promise<boolean> {
  try {
    await db.select().from(utilities).limit(1);
    return true;
  } catch (error) {
    console.error("Database connection test failed:", error);
    return false;
  }
}
