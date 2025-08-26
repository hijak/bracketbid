import { 
  mysqlTable, 
  varchar, 
  text, 
  timestamp, 
  int, 
  decimal, 
  boolean, 
  json,
  unique,
  index
} from 'drizzle-orm/mysql-core'
import { relations } from 'drizzle-orm'

// Users table - supports both email/password and OAuth
export const users = mysqlTable('users', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  avatar: varchar('avatar', { length: 500 }),
  passwordHash: varchar('password_hash', { length: 255 }), // nullable for OAuth-only users
  emailVerified: boolean('email_verified').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
  emailIdx: index('email_idx').on(table.email),
}))

// OAuth accounts - supports multiple providers per user
export const oauthAccounts = mysqlTable('oauth_accounts', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: varchar('user_id', { length: 36 }).notNull(),
  provider: varchar('provider', { length: 50 }).notNull(), // 'google', 'microsoft', 'facebook', etc.
  providerAccountId: varchar('provider_account_id', { length: 255 }).notNull(),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  expiresAt: timestamp('expires_at'),
  tokenType: varchar('token_type', { length: 50 }),
  scope: text('scope'),
  idToken: text('id_token'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
  providerAccountUnique: unique('provider_account_unique').on(table.provider, table.providerAccountId),
  userIdx: index('user_idx').on(table.userId),
}))

// Organizations
export const organizations = mysqlTable('organizations', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description'),
  plan: varchar('plan', { length: 20 }).notNull().default('free'), // 'free', 'pro'
  ownerId: varchar('owner_id', { length: 36 }).notNull(),
  settings: json('settings'), // organization-specific settings
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
  slugIdx: index('slug_idx').on(table.slug),
  ownerIdx: index('owner_idx').on(table.ownerId),
}))

// Organization memberships with roles
export const organizationMembers = mysqlTable('organization_members', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  organizationId: varchar('organization_id', { length: 36 }).notNull(),
  userId: varchar('user_id', { length: 36 }).notNull(),
  role: varchar('role', { length: 20 }).notNull().default('member'), // 'owner', 'admin', 'staff', 'member'
  invitedBy: varchar('invited_by', { length: 36 }),
  joinedAt: timestamp('joined_at').defaultNow(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  orgUserUnique: unique('org_user_unique').on(table.organizationId, table.userId),
  orgIdx: index('org_idx').on(table.organizationId),
  userIdx: index('user_idx').on(table.userId),
}))

// Events
export const events = mysqlTable('events', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  venue: varchar('venue', { length: 255 }),
  startDate: timestamp('start_date').notNull(),
  endDate: timestamp('end_date'),
  code: varchar('code', { length: 20 }).notNull().unique(), // public join code
  status: varchar('status', { length: 20 }).notNull().default('draft'), // 'draft', 'active', 'completed', 'cancelled'
  organizationId: varchar('organization_id', { length: 36 }).notNull(),
  createdBy: varchar('created_by', { length: 36 }).notNull(),
  settings: json('settings'), // event-specific settings
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
  codeIdx: index('code_idx').on(table.code),
  orgIdx: index('org_idx').on(table.organizationId),
  statusIdx: index('status_idx').on(table.status),
}))

// Tournaments
export const tournaments = mysqlTable('tournaments', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: varchar('name', { length: 255 }).notNull(),
  format: varchar('format', { length: 20 }).notNull(), // 'swiss', 'round_robin', 'single_elimination'
  maxPlayers: int('max_players'),
  rounds: int('rounds'), // total rounds (for Swiss/Round Robin)
  currentRound: int('current_round').default(0),
  status: varchar('status', { length: 20 }).notNull().default('draft'), // 'draft', 'active', 'paused', 'completed'
  eventId: varchar('event_id', { length: 36 }).notNull(),
  settings: json('settings'), // tournament-specific rules, tie-breakers, etc.
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
  eventIdx: index('event_idx').on(table.eventId),
  statusIdx: index('status_idx').on(table.status),
}))

// Tournament Players
export const tournamentPlayers = mysqlTable('tournament_players', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  tournamentId: varchar('tournament_id', { length: 36 }).notNull(),
  userId: varchar('user_id', { length: 36 }),
  playerName: varchar('player_name', { length: 255 }).notNull(), // for non-registered players
  seed: int('seed'),
  points: decimal('points', { precision: 5, scale: 2 }).default('0'),
  wins: int('wins').default(0),
  losses: int('losses').default(0),
  draws: int('draws').default(0),
  buchholz: decimal('buchholz', { precision: 8, scale: 2 }).default('0'), // tie-breaker for Swiss
  checkedIn: boolean('checked_in').default(false),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  tournamentIdx: index('tournament_idx').on(table.tournamentId),
  userIdx: index('user_idx').on(table.userId),
}))

// Tournament Matches
export const tournamentMatches = mysqlTable('tournament_matches', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  tournamentId: varchar('tournament_id', { length: 36 }).notNull(),
  round: int('round').notNull(),
  table: int('table'),
  player1Id: varchar('player1_id', { length: 36 }).notNull(),
  player2Id: varchar('player2_id', { length: 36 }),
  result: varchar('result', { length: 20 }), // '1-0', '0-1', '0.5-0.5', 'bye'
  status: varchar('status', { length: 20 }).notNull().default('pending'), // 'pending', 'playing', 'completed'
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  tournamentRoundIdx: index('tournament_round_idx').on(table.tournamentId, table.round),
  statusIdx: index('status_idx').on(table.status),
}))

// Auctions
export const auctions = mysqlTable('auctions', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  type: varchar('type', { length: 20 }).notNull().default('silent'), // 'silent', 'live'
  status: varchar('status', { length: 20 }).notNull().default('draft'), // 'draft', 'preview', 'active', 'closed', 'completed'
  startTime: timestamp('start_time'),
  endTime: timestamp('end_time'),
  softCloseMinutes: int('soft_close_minutes').default(5), // extend time if bid in last X minutes
  eventId: varchar('event_id', { length: 36 }).notNull(),
  settings: json('settings'), // auction-specific rules
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
  eventIdx: index('event_idx').on(table.eventId),
  statusIdx: index('status_idx').on(table.status),
}))

// Auction Lots
export const auctionLots = mysqlTable('auction_lots', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  auctionId: varchar('auction_id', { length: 36 }).notNull(),
  lotNumber: int('lot_number').notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  images: json('images'), // array of image URLs
  startingBid: decimal('starting_bid', { precision: 10, scale: 2 }).notNull(),
  buyNowPrice: decimal('buy_now_price', { precision: 10, scale: 2 }),
  minIncrement: decimal('min_increment', { precision: 10, scale: 2 }).notNull(),
  currentBid: decimal('current_bid', { precision: 10, scale: 2 }).default('0'),
  bidCount: int('bid_count').default(0),
  status: varchar('status', { length: 20 }).notNull().default('active'), // 'active', 'sold', 'passed', 'withdrawn'
  winnerId: varchar('winner_id', { length: 36 }),
  soldPrice: decimal('sold_price', { precision: 10, scale: 2 }),
  closesAt: timestamp('closes_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
  auctionLotIdx: index('auction_lot_idx').on(table.auctionId, table.lotNumber),
  statusIdx: index('status_idx').on(table.status),
  closesAtIdx: index('closes_at_idx').on(table.closesAt),
}))

// Auction Bids
export const auctionBids = mysqlTable('auction_bids', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  lotId: varchar('lot_id', { length: 36 }).notNull(),
  userId: varchar('user_id', { length: 36 }),
  bidderName: varchar('bidder_name', { length: 255 }).notNull(), // for anonymous bidders
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  maxBid: decimal('max_bid', { precision: 10, scale: 2 }), // for auto-bidding
  type: varchar('type', { length: 20 }).notNull().default('manual'), // 'manual', 'auto', 'buy_now'
  isWinning: boolean('is_winning').default(false),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  lotIdx: index('lot_idx').on(table.lotId),
  userIdx: index('user_idx').on(table.userId),
  amountIdx: index('amount_idx').on(table.amount),
  createdAtIdx: index('created_at_idx').on(table.createdAt),
}))

// Event Participants (for access control and check-ins)
export const eventParticipants = mysqlTable('event_participants', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  eventId: varchar('event_id', { length: 36 }).notNull(),
  userId: varchar('user_id', { length: 36 }),
  participantName: varchar('participant_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }),
  role: varchar('role', { length: 20 }).notNull().default('participant'), // 'participant', 'player', 'bidder', 'staff'
  checkedIn: boolean('checked_in').default(false),
  checkedInAt: timestamp('checked_in_at'),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => ({
  eventUserIdx: unique('event_user_idx').on(table.eventId, table.userId),
  eventIdx: index('event_idx').on(table.eventId),
  roleIdx: index('role_idx').on(table.role),
}))

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  oauthAccounts: many(oauthAccounts),
  ownedOrganizations: many(organizations),
  organizationMemberships: many(organizationMembers),
  createdEvents: many(events),
  tournamentPlayers: many(tournamentPlayers),
  auctionBids: many(auctionBids),
  eventParticipations: many(eventParticipants),
}))

export const oauthAccountsRelations = relations(oauthAccounts, ({ one }) => ({
  user: one(users, { fields: [oauthAccounts.userId], references: [users.id] }),
}))

export const organizationsRelations = relations(organizations, ({ one, many }) => ({
  owner: one(users, { fields: [organizations.ownerId], references: [users.id] }),
  members: many(organizationMembers),
  events: many(events),
}))

export const organizationMembersRelations = relations(organizationMembers, ({ one }) => ({
  organization: one(organizations, { fields: [organizationMembers.organizationId], references: [organizations.id] }),
  user: one(users, { fields: [organizationMembers.userId], references: [users.id] }),
  inviter: one(users, { fields: [organizationMembers.invitedBy], references: [users.id] }),
}))

export const eventsRelations = relations(events, ({ one, many }) => ({
  organization: one(organizations, { fields: [events.organizationId], references: [organizations.id] }),
  creator: one(users, { fields: [events.createdBy], references: [users.id] }),
  tournaments: many(tournaments),
  auctions: many(auctions),
  participants: many(eventParticipants),
}))

export const tournamentsRelations = relations(tournaments, ({ one, many }) => ({
  event: one(events, { fields: [tournaments.eventId], references: [events.id] }),
  players: many(tournamentPlayers),
  matches: many(tournamentMatches),
}))

export const tournamentPlayersRelations = relations(tournamentPlayers, ({ one }) => ({
  tournament: one(tournaments, { fields: [tournamentPlayers.tournamentId], references: [tournaments.id] }),
  user: one(users, { fields: [tournamentPlayers.userId], references: [users.id] }),
}))

export const tournamentMatchesRelations = relations(tournamentMatches, ({ one }) => ({
  tournament: one(tournaments, { fields: [tournamentMatches.tournamentId], references: [tournaments.id] }),
  player1: one(tournamentPlayers, { fields: [tournamentMatches.player1Id], references: [tournamentPlayers.id] }),
  player2: one(tournamentPlayers, { fields: [tournamentMatches.player2Id], references: [tournamentPlayers.id] }),
}))

export const auctionsRelations = relations(auctions, ({ one, many }) => ({
  event: one(events, { fields: [auctions.eventId], references: [events.id] }),
  lots: many(auctionLots),
}))

export const auctionLotsRelations = relations(auctionLots, ({ one, many }) => ({
  auction: one(auctions, { fields: [auctionLots.auctionId], references: [auctions.id] }),
  winner: one(users, { fields: [auctionLots.winnerId], references: [users.id] }),
  bids: many(auctionBids),
}))

export const auctionBidsRelations = relations(auctionBids, ({ one }) => ({
  lot: one(auctionLots, { fields: [auctionBids.lotId], references: [auctionLots.id] }),
  user: one(users, { fields: [auctionBids.userId], references: [users.id] }),
}))

export const eventParticipantsRelations = relations(eventParticipants, ({ one }) => ({
  event: one(events, { fields: [eventParticipants.eventId], references: [events.id] }),
  user: one(users, { fields: [eventParticipants.userId], references: [users.id] }),
}))