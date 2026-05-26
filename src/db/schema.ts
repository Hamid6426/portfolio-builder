import {
  pgTable,
  timestamp,
  varchar,
  primaryKey,
  jsonb,
  integer,
} from "drizzle-orm/pg-core";

export const rolesTable = pgTable("roles", {
  id: integer().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
});

export const permissionsTable = pgTable("permissions", {
  id: integer().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
});

export const emailTypesTable = pgTable("email_types", {
  id: integer().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(), // e.g., 'EMAIL_VERIFICATION' | 'PASSWORD_RESET'
});

export const emailStatusesTable = pgTable("email_statuses", {
  id: integer().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(), // e.g., 'SENT' | 'DELIVERED' | 'FAILED'
});

export const userRolesTable = pgTable(
  "user_roles",
  {
    userId: integer()
      .references(() => usersTable.id, { onDelete: "cascade" })
      .notNull(),
    roleId: integer()
      .references(() => rolesTable.id, { onDelete: "cascade" })
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.roleId] })]
);

export const rolePermissionsTable = pgTable(
  "role_permissions",
  {
    roleId: integer()
      .references(() => rolesTable.id, { onDelete: "cascade" })
      .notNull(),
    permissionId: integer()
      .references(() => permissionsTable.id, { onDelete: "cascade" })
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.roleId, table.permissionId] })]
);

export const usersTable = pgTable("users", {
  id: integer().primaryKey(),
  fullName: varchar("full_name", { length: 255 }),
  passwordHash: varchar("password_hash", { length: 255 }),
  email: varchar("email", { length: 255 }).notNull().unique(),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export const emailLogsTable = pgTable("email_logs", {
  id: integer().primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id),
  typeId: integer("type_id")
    .notNull()
    .references(() => emailTypesTable.id),
  recipientEmail: varchar("recipient_email", { length: 255 }).notNull(),
  statusId: integer("status_id")
    .notNull()
    .references(() => emailStatusesTable.id),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export const apiTokensTable = pgTable("api_tokens", {
  id: integer().primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const authTokensTable = pgTable("auth_tokens", {
  id: integer().primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const verificationCodesTable = pgTable("verification_codes", {
  id: integer().primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  code: varchar("code", { length: 255 }).notNull(),
  typeId: integer("type_id")
    .notNull()
    .references(() => verificationCodeTypesTable.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }),
});

export const verificationCodeTypesTable = pgTable("verification_code_types", {
  id: integer().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
});

// BUILDING A CMS WE NEED pages and sections
// Pages will only need name and route while section will be connected to a page and will have JSON B.
// Just like component 1 section can be in 2 or more pages
export const pagesTable = pgTable("pages", {
  id: integer().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
});

export const sectionsTable = pgTable("sections", {
  id: integer().primaryKey(),
  type: varchar("type", { length: 255 }).notNull(), // hero, about, stats
  title: varchar("title", { length: 255 }),
  content: jsonb("content").notNull(), // THIS IS THE CMS CORE
});

export const pageSectionsTable = pgTable("page_sections", {
  id: integer().primaryKey(),
  pageId: integer("page_id")
    .notNull()
    .references(() => pagesTable.id, { onDelete: "cascade" }),
  sectionId: integer("section_id")
    .notNull()
    .references(() => sectionsTable.id, { onDelete: "cascade" }),
  position: integer("position").notNull(),
  layout: jsonb("layout"),
});

// which variant of the component
export const variantsTable = pgTable("variants", {
  id: integer().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(), // "button", "navbar", "footer"
  variant: varchar("variant", { length: 255 }).notNull(), // "primary", "secondary", "minimal"
  size: varchar("size", { length: 255 }).notNull(), // "small", "medium", "large"
});

// which global color theme is active (light, dark for now but in future we can have more themes)
export const themesTable = pgTable("themes", {
  id: integer().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
});

// which global font is active (pre defined on frontend in src/fonts folder)
export const fontsTable = pgTable("fonts", {
  id: integer().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
});

// rows of color with name like primary and value like #ffffff (it can only be updated - no new row is added)
export const colorsTable = pgTable("colors", {
  id: integer().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(), // "primary", "secondary", "background"
  value: varchar("value", { length: 7 }).notNull(), // "#ffffff"
});

// ...existing code...
// {
//   "colors": {
//     "background": "#ffffff",
//     "foreground": "#0f172a",
//     "primary": "#2563eb",
//     "secondary": "#64748b",
//     "muted": "#f1f5f9",
//     "border": "#e2e8f0"
//   },

//   "typography": {
//     "fontFamily": "Inter",
//     "baseSize": "16px",
//     "scale": 1.25
//   },

//   "radius": {
//     "sm": "6px",
//     "md": "10px",
//     "lg": "16px"
//   },

//   "shadow": {
//     "sm": "0 1px 2px rgba(0,0,0,0.05)",
//     "md": "0 4px 6px rgba(0,0,0,0.08)",
//     "lg": "0 10px 25px rgba(0,0,0,0.12)"
//   },

//   "spacing": {
//     "base": 8,
//     "scale": 1.25
//   }
// }
