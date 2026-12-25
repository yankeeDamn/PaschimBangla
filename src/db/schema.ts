import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  doublePrecision,
  foreignKey,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import {
  roles,
  statuses,
  type GuideSnapshot,
  type GuideStep,
  type Helpline,
} from "../lib/model";

import { lawyerStatuses, consultationStatuses } from "../lib/legal-model";

export const roleEnum = pgEnum("user_role", roles);
export const statusEnum = pgEnum("tracker_status", statuses);
const updated = () =>
  timestamp("updated_at", { withTimezone: true, mode: "string" })
    .defaultNow()
    .notNull();

export const users = pgTable(
  "users",
  {
    id: uuid().defaultRandom().primaryKey(),
    name: text().notNull(),
    email: text().notNull().unique(),
    password_hash: text().notNull(),
    role: roleEnum().notNull().default("CUSTOMER"),
    created_at: timestamp({ withTimezone: true, mode: "string" })
      .defaultNow()
      .notNull(),
  },
  (t) => [check("users_normal_email", sql.raw("email = lower(trim(email))"))],
);
export const sessions = pgTable(
  "sessions",
  {
    token_hash: text().primaryKey(),
    user_id: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expires_at: timestamp({ withTimezone: true }).notNull(),
  },
  (t) => [index("sessions_expiry").on(t.expires_at)],
);
export const authWindows = pgTable(
  "auth_windows",
  {
    key: text().primaryKey(),
    attempts: integer().notNull(),
    expires_at: timestamp({ withTimezone: true }).notNull(),
  },
  (t) => [index("auth_windows_expiry").on(t.expires_at)],
);

export const stateGovernance = pgTable(
  "state_governance",
  {
    id: serial().primaryKey(),
    state_name: text().notNull().default("West Bengal"),
    ruling_party: text(),
    chief_minister: text(),
    governor: text(),
    emergency_helplines: jsonb().$type<Helpline[]>().notNull().default([]),
    updated_at: updated(),
  },
  (t) => [check("one_state", sql.raw("id = 1"))],
);
export const districts = pgTable("districts", {
  id: serial().primaryKey(),
  name: text().notNull().unique(),
  slug: text().notNull().unique(),
  division: text().notNull(),
  geojson_key: text().notNull().unique(),
  hq_town: text(),
  dm_name: text(),
  dm_phone: text(),
  dm_email: text(),
  official_portal_url: text(),
  updated_at: updated(),
});
export const jurisdictions = pgTable(
  "police_jurisdictions",
  {
    id: serial().primaryKey(),
    district_id: integer()
      .notNull()
      .references(() => districts.id, { onDelete: "cascade" }),
    jurisdiction_name: text().notNull(),
    head_designation: text().notNull(),
    officer_name: text(),
    control_room_phone: text(),
    official_email: text(),
    updated_at: updated(),
  },
  (t) => [
    unique("jurisdiction_district_name").on(t.district_id, t.jurisdiction_name),
    unique("jurisdiction_district_id").on(t.district_id, t.id),
    check(
      "jurisdiction_designation",
      sql.raw(
        "head_designation in ('Superintendent of Police (SP)', 'Commissioner of Police (CP)')",
      ),
    ),
  ],
);
export const stations = pgTable(
  "police_stations",
  {
    id: serial().primaryKey(),
    district_id: integer()
      .notNull()
      .references(() => districts.id, { onDelete: "cascade" }),
    jurisdiction_id: integer().notNull(),
    station_name: text().notNull(),
    officer_in_charge: text(),
    pin_codes: text(),
    landline: text(),
    mobile: text(),
    address: text(),
    latitude: doublePrecision(),
    longitude: doublePrecision(),
  },
  (t) => [
    foreignKey({
      name: "station_jurisdiction_in_district",
      columns: [t.district_id, t.jurisdiction_id],
      foreignColumns: [jurisdictions.district_id, jurisdictions.id],
    }).onDelete("cascade"),
    unique("station_jurisdiction_name").on(t.jurisdiction_id, t.station_name),
    unique("station_district_id").on(t.district_id, t.id),
    check(
      "station_map_point",
      sql.raw(
        "(latitude IS NULL AND longitude IS NULL) OR (latitude IS NOT NULL AND longitude IS NOT NULL AND latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180)",
      ),
    ),
  ],
);
export const mlas = pgTable(
  "mlas",
  {
    id: serial().primaryKey(),
    district_id: integer()
      .notNull()
      .references(() => districts.id, { onDelete: "cascade" }),
    constituency_no: integer().notNull().unique(),
    constituency_name: text().notNull(),
    mla_name: text().notNull(),
    party: text().notNull(),
    contact_info: text(),
  },
  (t) => [index("mlas_district").on(t.district_id)],
);
export const guides = pgTable("action_guides", {
  id: serial().primaryKey(),
  category: text().notNull().unique(),
  title: text().notNull(),
  steps: jsonb().$type<GuideStep[]>().notNull(),
  required_documents: jsonb().$type<string[]>().notNull().default([]),
  timeline: text().notNull().default(""),
  updated_at: updated(),
});
export const trackers = pgTable(
  "customer_trackers",
  {
    id: uuid().primaryKey().defaultRandom(),
    user_id: uuid()
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    district_id: integer()
      .notNull()
      .references(() => districts.id, { onDelete: "restrict" }),
    police_station_id: integer().references(() => stations.id, {
      onDelete: "set null",
    }),
    category: text().notNull(),
    reference_number: text().notNull(),
    title: text().notNull(),
    status: statusEnum().notNull().default("PENDING"),
    filed_date: date().notNull(),
    next_followup_date: date(),
    notes: text(),
    completed_checklist_steps: jsonb().$type<number[]>().notNull().default([]),
    guide_snapshot: jsonb().$type<GuideSnapshot>(),
    updated_at: updated(),
  },
  (t) => [
    foreignKey({
      name: "tracker_station_in_district",
      columns: [t.district_id, t.police_station_id],
      foreignColumns: [stations.district_id, stations.id],
    }),
    index("tracker_owner_district").on(t.user_id, t.district_id),
  ],
);

export const citizenCases = pgTable(
  "citizen_cases",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    clientId: text("client_id").notNull(),
    issue: integer().notNull(),
    title: text().notNull(),
    reference: text().notNull().default(""),
    followUp: text("follow_up").notNull().default(""),
    status: integer().notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("citizen_case_owner_client").on(t.userId, t.clientId),
    index("citizen_case_owner_updated").on(t.userId, t.updatedAt),
    check("citizen_case_issue", sql`${t.issue} between 0 and 100`),
    check("citizen_case_status", sql`${t.status} between 0 and 3`),
    check("citizen_case_client_id", sql`length(${t.clientId}) between 1 and 80`),
    check("citizen_case_title", sql`length(${t.title}) between 1 and 300`),
    check("citizen_case_reference", sql`length(${t.reference}) <= 120`),
    check("citizen_case_follow_up", sql`${t.followUp} = '' or ${t.followUp} ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}
    check(
      "lawyer_location",
      sql`${t.latitude} between -90 and 90 and ${t.longitude} between -180 and 180`,
    ),
    check("lawyer_fee", sql`${t.consultationFeeInr} >= 0`),
    check("lawyer_practices", sql`cardinality(${t.practiceAreas}) > 0`),
  ],
);
export const legalConsultations = pgTable(
  "legal_consultations",
  {
    id: uuid().primaryKey().defaultRandom(),
    citizenId: uuid("citizen_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lawyerId: uuid("lawyer_id")
      .notNull()
      .references(() => lawyers.id, { onDelete: "restrict" }),
    trackerId: uuid("tracker_id").references(() => trackers.id, {
      onDelete: "set null",
    }),
    caseCategory: text("case_category").notNull(),
    preferredDate: date("preferred_date").notNull(),
    preferredSlot: text("preferred_slot").notNull(),
    caseSummary: text("case_summary"),
    status: consultationStatus().notNull().default("REQUESTED"),
  },
  (t) => [
    index("consultations_citizen_date").on(t.citizenId, t.preferredDate),
    index("consultations_lawyer_date").on(t.lawyerId, t.preferredDate),
    uniqueIndex("consultations_active_request")
      .on(t.citizenId, t.lawyerId, t.preferredDate, t.preferredSlot)
      .where(sql`${t.status} in ('REQUESTED','CONFIRMED')`),
    uniqueIndex("consultations_confirmed_slot")
      .on(t.lawyerId, t.preferredDate, t.preferredSlot)
      .where(sql`${t.status} = 'CONFIRMED'`),
  ],
);

export const userRelations = relations(users, ({ many }) => ({
  trackers: many(trackers),
  sessions: many(sessions),
}));
export const sessionRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.user_id], references: [users.id] }),
}));
export const districtRelations = relations(districts, ({ many }) => ({
  jurisdictions: many(jurisdictions),
  stations: many(stations),
  mlas: many(mlas),
  trackers: many(trackers),
}));
export const jurisdictionRelations = relations(
  jurisdictions,
  ({ one, many }) => ({
    district: one(districts, {
      fields: [jurisdictions.district_id],
      references: [districts.id],
    }),
    stations: many(stations),
  }),
);
export const stationRelations = relations(stations, ({ one, many }) => ({
  district: one(districts, {
    fields: [stations.district_id],
    references: [districts.id],
  }),
  jurisdiction: one(jurisdictions, {
    fields: [stations.jurisdiction_id],
    references: [jurisdictions.id],
  }),
  trackers: many(trackers),
}));
export const mlaRelations = relations(mlas, ({ one }) => ({
  district: one(districts, {
    fields: [mlas.district_id],
    references: [districts.id],
  }),
}));
export const trackerRelations = relations(trackers, ({ one }) => ({
  user: one(users, { fields: [trackers.user_id], references: [users.id] }),
  district: one(districts, {
    fields: [trackers.district_id],
    references: [districts.id],
  }),
  station: one(stations, {
    fields: [trackers.police_station_id],
    references: [stations.id],
  }),
}));

export const purchases = pgTable(
  "platform_purchases",
  {
    id: uuid().primaryKey(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    product: text({ enum: ["DOCUMENT_PACK", "CHAMBER_PRO"] }).notNull(),
    amount: integer().notNull(),
    state: text({ enum: ["PENDING", "PAID", "REFUND_PENDING", "REFUNDED"] })
      .notNull()
      .default("PENDING"),
    trackerId: uuid("tracker_id").references(() => trackers.id, {
      onDelete: "set null",
    }),
    documentKind: text("document_kind"),
    draft: text(),
    language: text(),
    created: timestamp({ withTimezone: true }).notNull().defaultNow(),
    paid: timestamp({ withTimezone: true }),
    starts: timestamp({ withTimezone: true }),
    expires: timestamp({ withTimezone: true }),
  },
  (t) => [
    index("purchase_owner").on(t.owner),
    check(
      "platform_price",
      sql`(${t.product}='DOCUMENT_PACK' AND ${t.amount}=99) OR (${t.product}='CHAMBER_PRO' AND ${t.amount}=799)`,
    ),
  ],
);
export const platformAudit = pgTable("platform_audit", {
  id: serial().primaryKey(),
  actor: uuid().references(() => users.id),
  subject: text().notNull(),
  event: text().notNull(),
  created: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const chamberClients = pgTable(
  "chamber_clients",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    name: text().notNull(),
    phone: text(),
    intake: jsonb().$type<Record<string, string>>().notNull().default({}),
  },
  (t) => [unique("chamber_client_owner").on(t.id, t.owner)],
);
export const chamberIntakes = pgTable("chamber_intakes", {
  owner: uuid()
    .primaryKey()
    .references(() => users.id),
  fields: text().array().notNull(),
});
export const chamberCases = pgTable(
  "chamber_cases",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    client: uuid().notNull(),
    title: text().notNull(),
    status: text({ enum: ["OPEN", "CLOSED"] })
      .notNull()
      .default("OPEN"),
    hearing: date(),
    notes: text().notNull().default(""),
  },
  (t) => [
    foreignKey({
      columns: [t.client, t.owner],
      foreignColumns: [chamberClients.id, chamberClients.owner],
    }),
    index("chamber_owner_hearing").on(t.owner, t.hearing),
  ],
);

export const noticeReviews = pgTable(
  "notice_reviews",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    advocate: uuid()
      .notNull()
      .references(() => lawyers.id),
    draft: text().notNull(),
    state: text({ enum: ["SUBMITTED", "APPROVED", "RETURNED"] })
      .notNull()
      .default("SUBMITTED"),
    feedback: text(),
    created: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("notice_owner").on(t.owner),
    index("notice_advocate").on(t.advocate),
    check(
      "notice_state",
      sql`${t.state} in ('SUBMITTED','APPROVED','RETURNED')`,
    ),
  ],
);

export const representatives = pgTable("civic_representatives", {
 id: serial().primaryKey(),
 localityId: integer("locality_id").notNull(),
 role: text().notNull(),
 seat: text().notNull(),
 name: text().notNull(),
 contact: text().notNull().default(""),
 source: text().notNull(),
 checked: date().notNull(),
 status: text().notNull().default("DRAFT"),
 revision: integer().notNull().default(1),
 sourceTitle: text("source_title").notNull().default(""),
 sourceDated: text("source_dated").notNull().default(""),
 stalenessNote: text("staleness_note").notNull().default(""),
 mappingNote: text("mapping_note").notNull().default(""),
 importBatch: text("import_batch").notNull().default(""),
 verifiedOn: date("verified_on"),
}, t=>[unique("civic_rep_seat").on(t.localityId,t.role,t.seat),check("civic_rep_status",sql`${t.status} in ('DRAFT','VERIFIED','PUBLISHED')`),check("civic_rep_verified_date",sql`${t.status} = 'DRAFT' or ${t.verifiedOn} is not null`),index("civic_rep_locality_role").on(t.localityId,t.role)]);

export const localityJurisdictions = pgTable("locality_jurisdictions", {
 id: serial().primaryKey(),
 localityId: integer("locality_id").notNull(),
 kind: text().notNull(),
 authorityId: text("authority_id").notNull(),
 authorityName: text("authority_name").notNull(),
 source: text().notNull(),
 checked: date().notNull(),
 evidence: text().notNull(),
 status: text().notNull().default("DRAFT"),
 verifiedOn: date("verified_on"),
 revision: integer().notNull().default(1),
}, t=>[
 unique("locality_jurisdiction_identity").on(t.localityId,t.kind,t.authorityId),
 check("locality_jurisdiction_kind",sql`${t.kind} in ('ASSEMBLY','PARLIAMENT','POLICE')`),
 check("locality_jurisdiction_status",sql`${t.status} in ('DRAFT','VERIFIED','PUBLISHED')`),
 check("locality_jurisdiction_verified",sql`(${t.status} = 'DRAFT' and ${t.verifiedOn} is null) or (${t.status} <> 'DRAFT' and ${t.verifiedOn} is not null)`),
 uniqueIndex("locality_jurisdiction_one_published").on(t.localityId,t.kind).where(sql`${t.status} = 'PUBLISHED'`),
]);
`),
  ],
);

export const lawyerStatus = pgEnum("lawyer_status", lawyerStatuses);
export const consultationStatus = pgEnum(
  "consultation_status",
  consultationStatuses,
);
export const lawyers = pgTable(
  "lawyers",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .unique()
      .references(() => users.id, { onDelete: "restrict" }),
    fullName: text("full_name").notNull(),
    barCouncilId: text("bar_council_id").unique(),
    barAssociation: text("bar_association").notNull(),
    courtJurisdiction: text("court_jurisdiction").notNull(),
    practiceAreas: text("practice_areas").array().notNull(),
    district: text()
      .notNull()
      .references(() => districts.name, {
        onDelete: "restrict",
        onUpdate: "cascade",
      }),
    subDivision: text("sub_division"),
    chamberAddress: text("chamber_address"),
    latitude: doublePrecision().notNull(),
    longitude: doublePrecision().notNull(),
    portfolioUrl: text("portfolio_url"),
    consultationFeeInr: integer("consultation_fee_inr"),
    phoneWhatsapp: text("phone_whatsapp"),
    isAvailableNow: boolean("is_available_now").notNull().default(false),
    status: lawyerStatus().notNull().default("PENDING"),
  },
  (t) => [
    index("lawyers_status_district").on(t.status, t.district),
    check(
      "lawyer_location",
      sql`${t.latitude} between -90 and 90 and ${t.longitude} between -180 and 180`,
    ),
    check("lawyer_fee", sql`${t.consultationFeeInr} >= 0`),
    check("lawyer_practices", sql`cardinality(${t.practiceAreas}) > 0`),
  ],
);
export const legalConsultations = pgTable(
  "legal_consultations",
  {
    id: uuid().primaryKey().defaultRandom(),
    citizenId: uuid("citizen_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lawyerId: uuid("lawyer_id")
      .notNull()
      .references(() => lawyers.id, { onDelete: "restrict" }),
    trackerId: uuid("tracker_id").references(() => trackers.id, {
      onDelete: "set null",
    }),
    caseCategory: text("case_category").notNull(),
    preferredDate: date("preferred_date").notNull(),
    preferredSlot: text("preferred_slot").notNull(),
    caseSummary: text("case_summary"),
    status: consultationStatus().notNull().default("REQUESTED"),
  },
  (t) => [
    index("consultations_citizen_date").on(t.citizenId, t.preferredDate),
    index("consultations_lawyer_date").on(t.lawyerId, t.preferredDate),
    uniqueIndex("consultations_active_request")
      .on(t.citizenId, t.lawyerId, t.preferredDate, t.preferredSlot)
      .where(sql`${t.status} in ('REQUESTED','CONFIRMED')`),
    uniqueIndex("consultations_confirmed_slot")
      .on(t.lawyerId, t.preferredDate, t.preferredSlot)
      .where(sql`${t.status} = 'CONFIRMED'`),
  ],
);

export const userRelations = relations(users, ({ many }) => ({
  trackers: many(trackers),
  sessions: many(sessions),
}));
export const sessionRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.user_id], references: [users.id] }),
}));
export const districtRelations = relations(districts, ({ many }) => ({
  jurisdictions: many(jurisdictions),
  stations: many(stations),
  mlas: many(mlas),
  trackers: many(trackers),
}));
export const jurisdictionRelations = relations(
  jurisdictions,
  ({ one, many }) => ({
    district: one(districts, {
      fields: [jurisdictions.district_id],
      references: [districts.id],
    }),
    stations: many(stations),
  }),
);
export const stationRelations = relations(stations, ({ one, many }) => ({
  district: one(districts, {
    fields: [stations.district_id],
    references: [districts.id],
  }),
  jurisdiction: one(jurisdictions, {
    fields: [stations.jurisdiction_id],
    references: [jurisdictions.id],
  }),
  trackers: many(trackers),
}));
export const mlaRelations = relations(mlas, ({ one }) => ({
  district: one(districts, {
    fields: [mlas.district_id],
    references: [districts.id],
  }),
}));
export const trackerRelations = relations(trackers, ({ one }) => ({
  user: one(users, { fields: [trackers.user_id], references: [users.id] }),
  district: one(districts, {
    fields: [trackers.district_id],
    references: [districts.id],
  }),
  station: one(stations, {
    fields: [trackers.police_station_id],
    references: [stations.id],
  }),
}));

export const purchases = pgTable(
  "platform_purchases",
  {
    id: uuid().primaryKey(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    product: text({ enum: ["DOCUMENT_PACK", "CHAMBER_PRO"] }).notNull(),
    amount: integer().notNull(),
    state: text({ enum: ["PENDING", "PAID", "REFUND_PENDING", "REFUNDED"] })
      .notNull()
      .default("PENDING"),
    trackerId: uuid("tracker_id").references(() => trackers.id, {
      onDelete: "set null",
    }),
    documentKind: text("document_kind"),
    draft: text(),
    language: text(),
    created: timestamp({ withTimezone: true }).notNull().defaultNow(),
    paid: timestamp({ withTimezone: true }),
    starts: timestamp({ withTimezone: true }),
    expires: timestamp({ withTimezone: true }),
  },
  (t) => [
    index("purchase_owner").on(t.owner),
    check(
      "platform_price",
      sql`(${t.product}='DOCUMENT_PACK' AND ${t.amount}=99) OR (${t.product}='CHAMBER_PRO' AND ${t.amount}=799)`,
    ),
  ],
);
export const platformAudit = pgTable("platform_audit", {
  id: serial().primaryKey(),
  actor: uuid().references(() => users.id),
  subject: text().notNull(),
  event: text().notNull(),
  created: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const chamberClients = pgTable(
  "chamber_clients",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    name: text().notNull(),
    phone: text(),
    intake: jsonb().$type<Record<string, string>>().notNull().default({}),
  },
  (t) => [unique("chamber_client_owner").on(t.id, t.owner)],
);
export const chamberIntakes = pgTable("chamber_intakes", {
  owner: uuid()
    .primaryKey()
    .references(() => users.id),
  fields: text().array().notNull(),
});
export const chamberCases = pgTable(
  "chamber_cases",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    client: uuid().notNull(),
    title: text().notNull(),
    status: text({ enum: ["OPEN", "CLOSED"] })
      .notNull()
      .default("OPEN"),
    hearing: date(),
    notes: text().notNull().default(""),
  },
  (t) => [
    foreignKey({
      columns: [t.client, t.owner],
      foreignColumns: [chamberClients.id, chamberClients.owner],
    }),
    index("chamber_owner_hearing").on(t.owner, t.hearing),
  ],
);

export const noticeReviews = pgTable(
  "notice_reviews",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    advocate: uuid()
      .notNull()
      .references(() => lawyers.id),
    draft: text().notNull(),
    state: text({ enum: ["SUBMITTED", "APPROVED", "RETURNED"] })
      .notNull()
      .default("SUBMITTED"),
    feedback: text(),
    created: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("notice_owner").on(t.owner),
    index("notice_advocate").on(t.advocate),
    check(
      "notice_state",
      sql`${t.state} in ('SUBMITTED','APPROVED','RETURNED')`,
    ),
  ],
);

export const representatives = pgTable("civic_representatives", {
 id: serial().primaryKey(),
 localityId: integer("locality_id").notNull(),
 role: text().notNull(),
 seat: text().notNull(),
 name: text().notNull(),
 contact: text().notNull().default(""),
 source: text().notNull(),
 checked: date().notNull(),
 status: text().notNull().default("DRAFT"),
 revision: integer().notNull().default(1),
 sourceTitle: text("source_title").notNull().default(""),
 sourceDated: text("source_dated").notNull().default(""),
 stalenessNote: text("staleness_note").notNull().default(""),
 mappingNote: text("mapping_note").notNull().default(""),
 importBatch: text("import_batch").notNull().default(""),
 verifiedOn: date("verified_on"),
}, t=>[unique("civic_rep_seat").on(t.localityId,t.role,t.seat),check("civic_rep_status",sql`${t.status} in ('DRAFT','VERIFIED','PUBLISHED')`),check("civic_rep_verified_date",sql`${t.status} = 'DRAFT' or ${t.verifiedOn} is not null`),index("civic_rep_locality_role").on(t.localityId,t.role)]);

export const localityJurisdictions = pgTable("locality_jurisdictions", {
 id: serial().primaryKey(),
 localityId: integer("locality_id").notNull(),
 kind: text().notNull(),
 authorityId: text("authority_id").notNull(),
 authorityName: text("authority_name").notNull(),
 source: text().notNull(),
 checked: date().notNull(),
 evidence: text().notNull(),
 status: text().notNull().default("DRAFT"),
 verifiedOn: date("verified_on"),
 revision: integer().notNull().default(1),
}, t=>[
 unique("locality_jurisdiction_identity").on(t.localityId,t.kind,t.authorityId),
 check("locality_jurisdiction_kind",sql`${t.kind} in ('ASSEMBLY','PARLIAMENT','POLICE')`),
 check("locality_jurisdiction_status",sql`${t.status} in ('DRAFT','VERIFIED','PUBLISHED')`),
 check("locality_jurisdiction_verified",sql`(${t.status} = 'DRAFT' and ${t.verifiedOn} is null) or (${t.status} <> 'DRAFT' and ${t.verifiedOn} is not null)`),
 uniqueIndex("locality_jurisdiction_one_published").on(t.localityId,t.kind).where(sql`${t.status} = 'PUBLISHED'`),
]);
`),
    check(
      "lawyer_location",
      sql`${t.latitude} between -90 and 90 and ${t.longitude} between -180 and 180`,
    ),
    check("lawyer_fee", sql`${t.consultationFeeInr} >= 0`),
    check("lawyer_practices", sql`cardinality(${t.practiceAreas}) > 0`),
  ],
);
export const legalConsultations = pgTable(
  "legal_consultations",
  {
    id: uuid().primaryKey().defaultRandom(),
    citizenId: uuid("citizen_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lawyerId: uuid("lawyer_id")
      .notNull()
      .references(() => lawyers.id, { onDelete: "restrict" }),
    trackerId: uuid("tracker_id").references(() => trackers.id, {
      onDelete: "set null",
    }),
    caseCategory: text("case_category").notNull(),
    preferredDate: date("preferred_date").notNull(),
    preferredSlot: text("preferred_slot").notNull(),
    caseSummary: text("case_summary"),
    status: consultationStatus().notNull().default("REQUESTED"),
  },
  (t) => [
    index("consultations_citizen_date").on(t.citizenId, t.preferredDate),
    index("consultations_lawyer_date").on(t.lawyerId, t.preferredDate),
    uniqueIndex("consultations_active_request")
      .on(t.citizenId, t.lawyerId, t.preferredDate, t.preferredSlot)
      .where(sql`${t.status} in ('REQUESTED','CONFIRMED')`),
    uniqueIndex("consultations_confirmed_slot")
      .on(t.lawyerId, t.preferredDate, t.preferredSlot)
      .where(sql`${t.status} = 'CONFIRMED'`),
  ],
);

export const userRelations = relations(users, ({ many }) => ({
  trackers: many(trackers),
  sessions: many(sessions),
}));
export const sessionRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.user_id], references: [users.id] }),
}));
export const districtRelations = relations(districts, ({ many }) => ({
  jurisdictions: many(jurisdictions),
  stations: many(stations),
  mlas: many(mlas),
  trackers: many(trackers),
}));
export const jurisdictionRelations = relations(
  jurisdictions,
  ({ one, many }) => ({
    district: one(districts, {
      fields: [jurisdictions.district_id],
      references: [districts.id],
    }),
    stations: many(stations),
  }),
);
export const stationRelations = relations(stations, ({ one, many }) => ({
  district: one(districts, {
    fields: [stations.district_id],
    references: [districts.id],
  }),
  jurisdiction: one(jurisdictions, {
    fields: [stations.jurisdiction_id],
    references: [jurisdictions.id],
  }),
  trackers: many(trackers),
}));
export const mlaRelations = relations(mlas, ({ one }) => ({
  district: one(districts, {
    fields: [mlas.district_id],
    references: [districts.id],
  }),
}));
export const trackerRelations = relations(trackers, ({ one }) => ({
  user: one(users, { fields: [trackers.user_id], references: [users.id] }),
  district: one(districts, {
    fields: [trackers.district_id],
    references: [districts.id],
  }),
  station: one(stations, {
    fields: [trackers.police_station_id],
    references: [stations.id],
  }),
}));

export const purchases = pgTable(
  "platform_purchases",
  {
    id: uuid().primaryKey(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    product: text({ enum: ["DOCUMENT_PACK", "CHAMBER_PRO"] }).notNull(),
    amount: integer().notNull(),
    state: text({ enum: ["PENDING", "PAID", "REFUND_PENDING", "REFUNDED"] })
      .notNull()
      .default("PENDING"),
    trackerId: uuid("tracker_id").references(() => trackers.id, {
      onDelete: "set null",
    }),
    documentKind: text("document_kind"),
    draft: text(),
    language: text(),
    created: timestamp({ withTimezone: true }).notNull().defaultNow(),
    paid: timestamp({ withTimezone: true }),
    starts: timestamp({ withTimezone: true }),
    expires: timestamp({ withTimezone: true }),
  },
  (t) => [
    index("purchase_owner").on(t.owner),
    check(
      "platform_price",
      sql`(${t.product}='DOCUMENT_PACK' AND ${t.amount}=99) OR (${t.product}='CHAMBER_PRO' AND ${t.amount}=799)`,
    ),
  ],
);
export const platformAudit = pgTable("platform_audit", {
  id: serial().primaryKey(),
  actor: uuid().references(() => users.id),
  subject: text().notNull(),
  event: text().notNull(),
  created: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const chamberClients = pgTable(
  "chamber_clients",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    name: text().notNull(),
    phone: text(),
    intake: jsonb().$type<Record<string, string>>().notNull().default({}),
  },
  (t) => [unique("chamber_client_owner").on(t.id, t.owner)],
);
export const chamberIntakes = pgTable("chamber_intakes", {
  owner: uuid()
    .primaryKey()
    .references(() => users.id),
  fields: text().array().notNull(),
});
export const chamberCases = pgTable(
  "chamber_cases",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    client: uuid().notNull(),
    title: text().notNull(),
    status: text({ enum: ["OPEN", "CLOSED"] })
      .notNull()
      .default("OPEN"),
    hearing: date(),
    notes: text().notNull().default(""),
  },
  (t) => [
    foreignKey({
      columns: [t.client, t.owner],
      foreignColumns: [chamberClients.id, chamberClients.owner],
    }),
    index("chamber_owner_hearing").on(t.owner, t.hearing),
  ],
);

export const noticeReviews = pgTable(
  "notice_reviews",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    advocate: uuid()
      .notNull()
      .references(() => lawyers.id),
    draft: text().notNull(),
    state: text({ enum: ["SUBMITTED", "APPROVED", "RETURNED"] })
      .notNull()
      .default("SUBMITTED"),
    feedback: text(),
    created: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("notice_owner").on(t.owner),
    index("notice_advocate").on(t.advocate),
    check(
      "notice_state",
      sql`${t.state} in ('SUBMITTED','APPROVED','RETURNED')`,
    ),
  ],
);

export const representatives = pgTable("civic_representatives", {
 id: serial().primaryKey(),
 localityId: integer("locality_id").notNull(),
 role: text().notNull(),
 seat: text().notNull(),
 name: text().notNull(),
 contact: text().notNull().default(""),
 source: text().notNull(),
 checked: date().notNull(),
 status: text().notNull().default("DRAFT"),
 revision: integer().notNull().default(1),
 sourceTitle: text("source_title").notNull().default(""),
 sourceDated: text("source_dated").notNull().default(""),
 stalenessNote: text("staleness_note").notNull().default(""),
 mappingNote: text("mapping_note").notNull().default(""),
 importBatch: text("import_batch").notNull().default(""),
 verifiedOn: date("verified_on"),
}, t=>[unique("civic_rep_seat").on(t.localityId,t.role,t.seat),check("civic_rep_status",sql`${t.status} in ('DRAFT','VERIFIED','PUBLISHED')`),check("civic_rep_verified_date",sql`${t.status} = 'DRAFT' or ${t.verifiedOn} is not null`),index("civic_rep_locality_role").on(t.localityId,t.role)]);

export const localityJurisdictions = pgTable("locality_jurisdictions", {
 id: serial().primaryKey(),
 localityId: integer("locality_id").notNull(),
 kind: text().notNull(),
 authorityId: text("authority_id").notNull(),
 authorityName: text("authority_name").notNull(),
 source: text().notNull(),
 checked: date().notNull(),
 evidence: text().notNull(),
 status: text().notNull().default("DRAFT"),
 verifiedOn: date("verified_on"),
 revision: integer().notNull().default(1),
}, t=>[
 unique("locality_jurisdiction_identity").on(t.localityId,t.kind,t.authorityId),
 check("locality_jurisdiction_kind",sql`${t.kind} in ('ASSEMBLY','PARLIAMENT','POLICE')`),
 check("locality_jurisdiction_status",sql`${t.status} in ('DRAFT','VERIFIED','PUBLISHED')`),
 check("locality_jurisdiction_verified",sql`(${t.status} = 'DRAFT' and ${t.verifiedOn} is null) or (${t.status} <> 'DRAFT' and ${t.verifiedOn} is not null)`),
 uniqueIndex("locality_jurisdiction_one_published").on(t.localityId,t.kind).where(sql`${t.status} = 'PUBLISHED'`),
]);
`),
  ],
);

export const lawyerStatus = pgEnum("lawyer_status", lawyerStatuses);
export const consultationStatus = pgEnum(
  "consultation_status",
  consultationStatuses,
);
export const lawyers = pgTable(
  "lawyers",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .unique()
      .references(() => users.id, { onDelete: "restrict" }),
    fullName: text("full_name").notNull(),
    barCouncilId: text("bar_council_id").unique(),
    barAssociation: text("bar_association").notNull(),
    courtJurisdiction: text("court_jurisdiction").notNull(),
    practiceAreas: text("practice_areas").array().notNull(),
    district: text()
      .notNull()
      .references(() => districts.name, {
        onDelete: "restrict",
        onUpdate: "cascade",
      }),
    subDivision: text("sub_division"),
    chamberAddress: text("chamber_address"),
    latitude: doublePrecision().notNull(),
    longitude: doublePrecision().notNull(),
    portfolioUrl: text("portfolio_url"),
    consultationFeeInr: integer("consultation_fee_inr"),
    phoneWhatsapp: text("phone_whatsapp"),
    isAvailableNow: boolean("is_available_now").notNull().default(false),
    status: lawyerStatus().notNull().default("PENDING"),
  },
  (t) => [
    index("lawyers_status_district").on(t.status, t.district),
    check(
      "lawyer_location",
      sql`${t.latitude} between -90 and 90 and ${t.longitude} between -180 and 180`,
    ),
    check("lawyer_fee", sql`${t.consultationFeeInr} >= 0`),
    check("lawyer_practices", sql`cardinality(${t.practiceAreas}) > 0`),
  ],
);
export const legalConsultations = pgTable(
  "legal_consultations",
  {
    id: uuid().primaryKey().defaultRandom(),
    citizenId: uuid("citizen_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lawyerId: uuid("lawyer_id")
      .notNull()
      .references(() => lawyers.id, { onDelete: "restrict" }),
    trackerId: uuid("tracker_id").references(() => trackers.id, {
      onDelete: "set null",
    }),
    caseCategory: text("case_category").notNull(),
    preferredDate: date("preferred_date").notNull(),
    preferredSlot: text("preferred_slot").notNull(),
    caseSummary: text("case_summary"),
    status: consultationStatus().notNull().default("REQUESTED"),
  },
  (t) => [
    index("consultations_citizen_date").on(t.citizenId, t.preferredDate),
    index("consultations_lawyer_date").on(t.lawyerId, t.preferredDate),
    uniqueIndex("consultations_active_request")
      .on(t.citizenId, t.lawyerId, t.preferredDate, t.preferredSlot)
      .where(sql`${t.status} in ('REQUESTED','CONFIRMED')`),
    uniqueIndex("consultations_confirmed_slot")
      .on(t.lawyerId, t.preferredDate, t.preferredSlot)
      .where(sql`${t.status} = 'CONFIRMED'`),
  ],
);

export const userRelations = relations(users, ({ many }) => ({
  trackers: many(trackers),
  sessions: many(sessions),
}));
export const sessionRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.user_id], references: [users.id] }),
}));
export const districtRelations = relations(districts, ({ many }) => ({
  jurisdictions: many(jurisdictions),
  stations: many(stations),
  mlas: many(mlas),
  trackers: many(trackers),
}));
export const jurisdictionRelations = relations(
  jurisdictions,
  ({ one, many }) => ({
    district: one(districts, {
      fields: [jurisdictions.district_id],
      references: [districts.id],
    }),
    stations: many(stations),
  }),
);
export const stationRelations = relations(stations, ({ one, many }) => ({
  district: one(districts, {
    fields: [stations.district_id],
    references: [districts.id],
  }),
  jurisdiction: one(jurisdictions, {
    fields: [stations.jurisdiction_id],
    references: [jurisdictions.id],
  }),
  trackers: many(trackers),
}));
export const mlaRelations = relations(mlas, ({ one }) => ({
  district: one(districts, {
    fields: [mlas.district_id],
    references: [districts.id],
  }),
}));
export const trackerRelations = relations(trackers, ({ one }) => ({
  user: one(users, { fields: [trackers.user_id], references: [users.id] }),
  district: one(districts, {
    fields: [trackers.district_id],
    references: [districts.id],
  }),
  station: one(stations, {
    fields: [trackers.police_station_id],
    references: [stations.id],
  }),
}));

export const purchases = pgTable(
  "platform_purchases",
  {
    id: uuid().primaryKey(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    product: text({ enum: ["DOCUMENT_PACK", "CHAMBER_PRO"] }).notNull(),
    amount: integer().notNull(),
    state: text({ enum: ["PENDING", "PAID", "REFUND_PENDING", "REFUNDED"] })
      .notNull()
      .default("PENDING"),
    trackerId: uuid("tracker_id").references(() => trackers.id, {
      onDelete: "set null",
    }),
    documentKind: text("document_kind"),
    draft: text(),
    language: text(),
    created: timestamp({ withTimezone: true }).notNull().defaultNow(),
    paid: timestamp({ withTimezone: true }),
    starts: timestamp({ withTimezone: true }),
    expires: timestamp({ withTimezone: true }),
  },
  (t) => [
    index("purchase_owner").on(t.owner),
    check(
      "platform_price",
      sql`(${t.product}='DOCUMENT_PACK' AND ${t.amount}=99) OR (${t.product}='CHAMBER_PRO' AND ${t.amount}=799)`,
    ),
  ],
);
export const platformAudit = pgTable("platform_audit", {
  id: serial().primaryKey(),
  actor: uuid().references(() => users.id),
  subject: text().notNull(),
  event: text().notNull(),
  created: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const chamberClients = pgTable(
  "chamber_clients",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    name: text().notNull(),
    phone: text(),
    intake: jsonb().$type<Record<string, string>>().notNull().default({}),
  },
  (t) => [unique("chamber_client_owner").on(t.id, t.owner)],
);
export const chamberIntakes = pgTable("chamber_intakes", {
  owner: uuid()
    .primaryKey()
    .references(() => users.id),
  fields: text().array().notNull(),
});
export const chamberCases = pgTable(
  "chamber_cases",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    client: uuid().notNull(),
    title: text().notNull(),
    status: text({ enum: ["OPEN", "CLOSED"] })
      .notNull()
      .default("OPEN"),
    hearing: date(),
    notes: text().notNull().default(""),
  },
  (t) => [
    foreignKey({
      columns: [t.client, t.owner],
      foreignColumns: [chamberClients.id, chamberClients.owner],
    }),
    index("chamber_owner_hearing").on(t.owner, t.hearing),
  ],
);

export const noticeReviews = pgTable(
  "notice_reviews",
  {
    id: uuid().primaryKey().defaultRandom(),
    owner: uuid()
      .notNull()
      .references(() => users.id),
    advocate: uuid()
      .notNull()
      .references(() => lawyers.id),
    draft: text().notNull(),
    state: text({ enum: ["SUBMITTED", "APPROVED", "RETURNED"] })
      .notNull()
      .default("SUBMITTED"),
    feedback: text(),
    created: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("notice_owner").on(t.owner),
    index("notice_advocate").on(t.advocate),
    check(
      "notice_state",
      sql`${t.state} in ('SUBMITTED','APPROVED','RETURNED')`,
    ),
  ],
);

export const representatives = pgTable("civic_representatives", {
 id: serial().primaryKey(),
 localityId: integer("locality_id").notNull(),
 role: text().notNull(),
 seat: text().notNull(),
 name: text().notNull(),
 contact: text().notNull().default(""),
 source: text().notNull(),
 checked: date().notNull(),
 status: text().notNull().default("DRAFT"),
 revision: integer().notNull().default(1),
 sourceTitle: text("source_title").notNull().default(""),
 sourceDated: text("source_dated").notNull().default(""),
 stalenessNote: text("staleness_note").notNull().default(""),
 mappingNote: text("mapping_note").notNull().default(""),
 importBatch: text("import_batch").notNull().default(""),
 verifiedOn: date("verified_on"),
}, t=>[unique("civic_rep_seat").on(t.localityId,t.role,t.seat),check("civic_rep_status",sql`${t.status} in ('DRAFT','VERIFIED','PUBLISHED')`),check("civic_rep_verified_date",sql`${t.status} = 'DRAFT' or ${t.verifiedOn} is not null`),index("civic_rep_locality_role").on(t.localityId,t.role)]);

export const localityJurisdictions = pgTable("locality_jurisdictions", {
 id: serial().primaryKey(),
 localityId: integer("locality_id").notNull(),
 kind: text().notNull(),
 authorityId: text("authority_id").notNull(),
 authorityName: text("authority_name").notNull(),
 source: text().notNull(),
 checked: date().notNull(),
 evidence: text().notNull(),
 status: text().notNull().default("DRAFT"),
 verifiedOn: date("verified_on"),
 revision: integer().notNull().default(1),
}, t=>[
 unique("locality_jurisdiction_identity").on(t.localityId,t.kind,t.authorityId),
 check("locality_jurisdiction_kind",sql`${t.kind} in ('ASSEMBLY','PARLIAMENT','POLICE')`),
 check("locality_jurisdiction_status",sql`${t.status} in ('DRAFT','VERIFIED','PUBLISHED')`),
 check("locality_jurisdiction_verified",sql`(${t.status} = 'DRAFT' and ${t.verifiedOn} is null) or (${t.status} <> 'DRAFT' and ${t.verifiedOn} is not null)`),
 uniqueIndex("locality_jurisdiction_one_published").on(t.localityId,t.kind).where(sql`${t.status} = 'PUBLISHED'`),
]);
