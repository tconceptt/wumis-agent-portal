import { pgTable, smallint, text, primaryKey } from "drizzle-orm/pg-core";
import type { InferSelectModel } from "drizzle-orm";

/**
 * Represents a utility company (e.g., a city's water or power service).
 */
export const utilities = pgTable("utilities", {
  /**
   * Unique identifier for the utility.
   */
  id: smallint("id").primaryKey(),
  /**
   * Full name of the utility (e.g., "Dire Dawa").
   */
  name: text("name").notNull(),
  /**
   * A short, lowercase, URL-friendly identifier (e.g., "dire").
   */
  slug: text("slug").notNull(),
});

/**
 * Maps legacy customer codes to new WUMIS codes for a specific utility.
 */
export const code_mappings = pgTable(
  "code_mappings",
  {
    /**
     * Foreign key referencing the `utilities.id`.
     */
    utility_id: smallint("utility_id")
      .notNull()
      .references(() => utilities.id),
    /**
     * The customer code from the old, legacy system.
     */
    old_code: text("old_code").notNull(),
    /**
     * The new, corresponding WUMIS customer code.
     */
    wumis_code: text("wumis_code").notNull(),
  },
  (t) => ({
    /**
     * Composite primary key ensuring that each old_code is unique per utility.
     */
    pk: primaryKey({ columns: [t.utility_id, t.old_code] }),
  })
);

export type Utility = InferSelectModel<typeof utilities>;
export type CodeMapping = InferSelectModel<typeof code_mappings>;
