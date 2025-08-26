"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventParticipantsRelations = exports.auctionBidsRelations = exports.auctionLotsRelations = exports.auctionsRelations = exports.tournamentMatchesRelations = exports.tournamentPlayersRelations = exports.tournamentsRelations = exports.eventsRelations = exports.organizationMembersRelations = exports.organizationsRelations = exports.oauthAccountsRelations = exports.usersRelations = exports.eventParticipants = exports.auctionBids = exports.auctionLots = exports.auctions = exports.tournamentMatches = exports.tournamentPlayers = exports.tournaments = exports.events = exports.organizationMembers = exports.organizations = exports.oauthAccounts = exports.users = void 0;
const mysql_core_1 = require("drizzle-orm/mysql-core");
const drizzle_orm_1 = require("drizzle-orm");
// Users table - supports both email/password and OAuth
exports.users = (0, mysql_core_1.mysqlTable)('users', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    email: (0, mysql_core_1.varchar)('email', { length: 255 }).notNull().unique(),
    name: (0, mysql_core_1.varchar)('name', { length: 255 }).notNull(),
    avatar: (0, mysql_core_1.varchar)('avatar', { length: 500 }),
    passwordHash: (0, mysql_core_1.varchar)('password_hash', { length: 255 }), // nullable for OAuth-only users
    emailVerified: (0, mysql_core_1.boolean)('email_verified').default(false),
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
    updatedAt: (0, mysql_core_1.timestamp)('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
    emailIdx: (0, mysql_core_1.index)('email_idx').on(table.email),
}));
// OAuth accounts - supports multiple providers per user
exports.oauthAccounts = (0, mysql_core_1.mysqlTable)('oauth_accounts', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: (0, mysql_core_1.varchar)('user_id', { length: 36 }).notNull(),
    provider: (0, mysql_core_1.varchar)('provider', { length: 50 }).notNull(), // 'google', 'microsoft', 'facebook', etc.
    providerAccountId: (0, mysql_core_1.varchar)('provider_account_id', { length: 255 }).notNull(),
    accessToken: (0, mysql_core_1.text)('access_token'),
    refreshToken: (0, mysql_core_1.text)('refresh_token'),
    expiresAt: (0, mysql_core_1.timestamp)('expires_at'),
    tokenType: (0, mysql_core_1.varchar)('token_type', { length: 50 }),
    scope: (0, mysql_core_1.text)('scope'),
    idToken: (0, mysql_core_1.text)('id_token'),
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
    updatedAt: (0, mysql_core_1.timestamp)('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
    providerAccountUnique: (0, mysql_core_1.unique)('provider_account_unique').on(table.provider, table.providerAccountId),
    userIdx: (0, mysql_core_1.index)('user_idx').on(table.userId),
}));
// Organizations
exports.organizations = (0, mysql_core_1.mysqlTable)('organizations', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    name: (0, mysql_core_1.varchar)('name', { length: 255 }).notNull(),
    slug: (0, mysql_core_1.varchar)('slug', { length: 255 }).notNull().unique(),
    description: (0, mysql_core_1.text)('description'),
    plan: (0, mysql_core_1.varchar)('plan', { length: 20 }).notNull().default('free'), // 'free', 'pro'
    ownerId: (0, mysql_core_1.varchar)('owner_id', { length: 36 }).notNull(),
    settings: (0, mysql_core_1.json)('settings'), // organization-specific settings
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
    updatedAt: (0, mysql_core_1.timestamp)('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
    slugIdx: (0, mysql_core_1.index)('slug_idx').on(table.slug),
    ownerIdx: (0, mysql_core_1.index)('owner_idx').on(table.ownerId),
}));
// Organization memberships with roles
exports.organizationMembers = (0, mysql_core_1.mysqlTable)('organization_members', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    organizationId: (0, mysql_core_1.varchar)('organization_id', { length: 36 }).notNull(),
    userId: (0, mysql_core_1.varchar)('user_id', { length: 36 }).notNull(),
    role: (0, mysql_core_1.varchar)('role', { length: 20 }).notNull().default('member'), // 'owner', 'admin', 'staff', 'member'
    invitedBy: (0, mysql_core_1.varchar)('invited_by', { length: 36 }),
    joinedAt: (0, mysql_core_1.timestamp)('joined_at').defaultNow(),
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
}, (table) => ({
    orgUserUnique: (0, mysql_core_1.unique)('org_user_unique').on(table.organizationId, table.userId),
    orgIdx: (0, mysql_core_1.index)('org_idx').on(table.organizationId),
    userIdx: (0, mysql_core_1.index)('user_idx').on(table.userId),
}));
// Events
exports.events = (0, mysql_core_1.mysqlTable)('events', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    name: (0, mysql_core_1.varchar)('name', { length: 255 }).notNull(),
    description: (0, mysql_core_1.text)('description'),
    venue: (0, mysql_core_1.varchar)('venue', { length: 255 }),
    startDate: (0, mysql_core_1.timestamp)('start_date').notNull(),
    endDate: (0, mysql_core_1.timestamp)('end_date'),
    code: (0, mysql_core_1.varchar)('code', { length: 20 }).notNull().unique(), // public join code
    status: (0, mysql_core_1.varchar)('status', { length: 20 }).notNull().default('draft'), // 'draft', 'active', 'completed', 'cancelled'
    organizationId: (0, mysql_core_1.varchar)('organization_id', { length: 36 }).notNull(),
    createdBy: (0, mysql_core_1.varchar)('created_by', { length: 36 }).notNull(),
    settings: (0, mysql_core_1.json)('settings'), // event-specific settings
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
    updatedAt: (0, mysql_core_1.timestamp)('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
    codeIdx: (0, mysql_core_1.index)('code_idx').on(table.code),
    orgIdx: (0, mysql_core_1.index)('org_idx').on(table.organizationId),
    statusIdx: (0, mysql_core_1.index)('status_idx').on(table.status),
}));
// Tournaments
exports.tournaments = (0, mysql_core_1.mysqlTable)('tournaments', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    name: (0, mysql_core_1.varchar)('name', { length: 255 }).notNull(),
    format: (0, mysql_core_1.varchar)('format', { length: 20 }).notNull(), // 'swiss', 'round_robin', 'single_elimination'
    maxPlayers: (0, mysql_core_1.int)('max_players'),
    rounds: (0, mysql_core_1.int)('rounds'), // total rounds (for Swiss/Round Robin)
    currentRound: (0, mysql_core_1.int)('current_round').default(0),
    status: (0, mysql_core_1.varchar)('status', { length: 20 }).notNull().default('draft'), // 'draft', 'active', 'paused', 'completed'
    eventId: (0, mysql_core_1.varchar)('event_id', { length: 36 }).notNull(),
    settings: (0, mysql_core_1.json)('settings'), // tournament-specific rules, tie-breakers, etc.
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
    updatedAt: (0, mysql_core_1.timestamp)('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
    eventIdx: (0, mysql_core_1.index)('event_idx').on(table.eventId),
    statusIdx: (0, mysql_core_1.index)('status_idx').on(table.status),
}));
// Tournament Players
exports.tournamentPlayers = (0, mysql_core_1.mysqlTable)('tournament_players', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    tournamentId: (0, mysql_core_1.varchar)('tournament_id', { length: 36 }).notNull(),
    userId: (0, mysql_core_1.varchar)('user_id', { length: 36 }),
    playerName: (0, mysql_core_1.varchar)('player_name', { length: 255 }).notNull(), // for non-registered players
    seed: (0, mysql_core_1.int)('seed'),
    points: (0, mysql_core_1.decimal)('points', { precision: 5, scale: 2 }).default('0'),
    wins: (0, mysql_core_1.int)('wins').default(0),
    losses: (0, mysql_core_1.int)('losses').default(0),
    draws: (0, mysql_core_1.int)('draws').default(0),
    buchholz: (0, mysql_core_1.decimal)('buchholz', { precision: 8, scale: 2 }).default('0'), // tie-breaker for Swiss
    checkedIn: (0, mysql_core_1.boolean)('checked_in').default(false),
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
}, (table) => ({
    tournamentIdx: (0, mysql_core_1.index)('tournament_idx').on(table.tournamentId),
    userIdx: (0, mysql_core_1.index)('user_idx').on(table.userId),
}));
// Tournament Matches
exports.tournamentMatches = (0, mysql_core_1.mysqlTable)('tournament_matches', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    tournamentId: (0, mysql_core_1.varchar)('tournament_id', { length: 36 }).notNull(),
    round: (0, mysql_core_1.int)('round').notNull(),
    table: (0, mysql_core_1.int)('table'),
    player1Id: (0, mysql_core_1.varchar)('player1_id', { length: 36 }).notNull(),
    player2Id: (0, mysql_core_1.varchar)('player2_id', { length: 36 }),
    result: (0, mysql_core_1.varchar)('result', { length: 20 }), // '1-0', '0-1', '0.5-0.5', 'bye'
    status: (0, mysql_core_1.varchar)('status', { length: 20 }).notNull().default('pending'), // 'pending', 'playing', 'completed'
    startedAt: (0, mysql_core_1.timestamp)('started_at'),
    completedAt: (0, mysql_core_1.timestamp)('completed_at'),
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
}, (table) => ({
    tournamentRoundIdx: (0, mysql_core_1.index)('tournament_round_idx').on(table.tournamentId, table.round),
    statusIdx: (0, mysql_core_1.index)('status_idx').on(table.status),
}));
// Auctions
exports.auctions = (0, mysql_core_1.mysqlTable)('auctions', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    name: (0, mysql_core_1.varchar)('name', { length: 255 }).notNull(),
    description: (0, mysql_core_1.text)('description'),
    type: (0, mysql_core_1.varchar)('type', { length: 20 }).notNull().default('silent'), // 'silent', 'live'
    status: (0, mysql_core_1.varchar)('status', { length: 20 }).notNull().default('draft'), // 'draft', 'preview', 'active', 'closed', 'completed'
    startTime: (0, mysql_core_1.timestamp)('start_time'),
    endTime: (0, mysql_core_1.timestamp)('end_time'),
    softCloseMinutes: (0, mysql_core_1.int)('soft_close_minutes').default(5), // extend time if bid in last X minutes
    eventId: (0, mysql_core_1.varchar)('event_id', { length: 36 }).notNull(),
    settings: (0, mysql_core_1.json)('settings'), // auction-specific rules
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
    updatedAt: (0, mysql_core_1.timestamp)('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
    eventIdx: (0, mysql_core_1.index)('event_idx').on(table.eventId),
    statusIdx: (0, mysql_core_1.index)('status_idx').on(table.status),
}));
// Auction Lots
exports.auctionLots = (0, mysql_core_1.mysqlTable)('auction_lots', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    auctionId: (0, mysql_core_1.varchar)('auction_id', { length: 36 }).notNull(),
    lotNumber: (0, mysql_core_1.int)('lot_number').notNull(),
    title: (0, mysql_core_1.varchar)('title', { length: 255 }).notNull(),
    description: (0, mysql_core_1.text)('description'),
    images: (0, mysql_core_1.json)('images'), // array of image URLs
    startingBid: (0, mysql_core_1.decimal)('starting_bid', { precision: 10, scale: 2 }).notNull(),
    buyNowPrice: (0, mysql_core_1.decimal)('buy_now_price', { precision: 10, scale: 2 }),
    minIncrement: (0, mysql_core_1.decimal)('min_increment', { precision: 10, scale: 2 }).notNull(),
    currentBid: (0, mysql_core_1.decimal)('current_bid', { precision: 10, scale: 2 }).default('0'),
    bidCount: (0, mysql_core_1.int)('bid_count').default(0),
    status: (0, mysql_core_1.varchar)('status', { length: 20 }).notNull().default('active'), // 'active', 'sold', 'passed', 'withdrawn'
    winnerId: (0, mysql_core_1.varchar)('winner_id', { length: 36 }),
    soldPrice: (0, mysql_core_1.decimal)('sold_price', { precision: 10, scale: 2 }),
    closesAt: (0, mysql_core_1.timestamp)('closes_at'),
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
    updatedAt: (0, mysql_core_1.timestamp)('updated_at').defaultNow().onUpdateNow(),
}, (table) => ({
    auctionLotIdx: (0, mysql_core_1.index)('auction_lot_idx').on(table.auctionId, table.lotNumber),
    statusIdx: (0, mysql_core_1.index)('status_idx').on(table.status),
    closesAtIdx: (0, mysql_core_1.index)('closes_at_idx').on(table.closesAt),
}));
// Auction Bids
exports.auctionBids = (0, mysql_core_1.mysqlTable)('auction_bids', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    lotId: (0, mysql_core_1.varchar)('lot_id', { length: 36 }).notNull(),
    userId: (0, mysql_core_1.varchar)('user_id', { length: 36 }),
    bidderName: (0, mysql_core_1.varchar)('bidder_name', { length: 255 }).notNull(), // for anonymous bidders
    amount: (0, mysql_core_1.decimal)('amount', { precision: 10, scale: 2 }).notNull(),
    maxBid: (0, mysql_core_1.decimal)('max_bid', { precision: 10, scale: 2 }), // for auto-bidding
    type: (0, mysql_core_1.varchar)('type', { length: 20 }).notNull().default('manual'), // 'manual', 'auto', 'buy_now'
    isWinning: (0, mysql_core_1.boolean)('is_winning').default(false),
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
}, (table) => ({
    lotIdx: (0, mysql_core_1.index)('lot_idx').on(table.lotId),
    userIdx: (0, mysql_core_1.index)('user_idx').on(table.userId),
    amountIdx: (0, mysql_core_1.index)('amount_idx').on(table.amount),
    createdAtIdx: (0, mysql_core_1.index)('created_at_idx').on(table.createdAt),
}));
// Event Participants (for access control and check-ins)
exports.eventParticipants = (0, mysql_core_1.mysqlTable)('event_participants', {
    id: (0, mysql_core_1.varchar)('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
    eventId: (0, mysql_core_1.varchar)('event_id', { length: 36 }).notNull(),
    userId: (0, mysql_core_1.varchar)('user_id', { length: 36 }),
    participantName: (0, mysql_core_1.varchar)('participant_name', { length: 255 }).notNull(),
    email: (0, mysql_core_1.varchar)('email', { length: 255 }),
    role: (0, mysql_core_1.varchar)('role', { length: 20 }).notNull().default('participant'), // 'participant', 'player', 'bidder', 'staff'
    checkedIn: (0, mysql_core_1.boolean)('checked_in').default(false),
    checkedInAt: (0, mysql_core_1.timestamp)('checked_in_at'),
    createdAt: (0, mysql_core_1.timestamp)('created_at').defaultNow(),
}, (table) => ({
    eventUserIdx: (0, mysql_core_1.unique)('event_user_idx').on(table.eventId, table.userId),
    eventIdx: (0, mysql_core_1.index)('event_idx').on(table.eventId),
    roleIdx: (0, mysql_core_1.index)('role_idx').on(table.role),
}));
// Relations
exports.usersRelations = (0, drizzle_orm_1.relations)(exports.users, ({ many }) => ({
    oauthAccounts: many(exports.oauthAccounts),
    ownedOrganizations: many(exports.organizations),
    organizationMemberships: many(exports.organizationMembers),
    createdEvents: many(exports.events),
    tournamentPlayers: many(exports.tournamentPlayers),
    auctionBids: many(exports.auctionBids),
    eventParticipations: many(exports.eventParticipants),
}));
exports.oauthAccountsRelations = (0, drizzle_orm_1.relations)(exports.oauthAccounts, ({ one }) => ({
    user: one(exports.users, { fields: [exports.oauthAccounts.userId], references: [exports.users.id] }),
}));
exports.organizationsRelations = (0, drizzle_orm_1.relations)(exports.organizations, ({ one, many }) => ({
    owner: one(exports.users, { fields: [exports.organizations.ownerId], references: [exports.users.id] }),
    members: many(exports.organizationMembers),
    events: many(exports.events),
}));
exports.organizationMembersRelations = (0, drizzle_orm_1.relations)(exports.organizationMembers, ({ one }) => ({
    organization: one(exports.organizations, { fields: [exports.organizationMembers.organizationId], references: [exports.organizations.id] }),
    user: one(exports.users, { fields: [exports.organizationMembers.userId], references: [exports.users.id] }),
    inviter: one(exports.users, { fields: [exports.organizationMembers.invitedBy], references: [exports.users.id] }),
}));
exports.eventsRelations = (0, drizzle_orm_1.relations)(exports.events, ({ one, many }) => ({
    organization: one(exports.organizations, { fields: [exports.events.organizationId], references: [exports.organizations.id] }),
    creator: one(exports.users, { fields: [exports.events.createdBy], references: [exports.users.id] }),
    tournaments: many(exports.tournaments),
    auctions: many(exports.auctions),
    participants: many(exports.eventParticipants),
}));
exports.tournamentsRelations = (0, drizzle_orm_1.relations)(exports.tournaments, ({ one, many }) => ({
    event: one(exports.events, { fields: [exports.tournaments.eventId], references: [exports.events.id] }),
    players: many(exports.tournamentPlayers),
    matches: many(exports.tournamentMatches),
}));
exports.tournamentPlayersRelations = (0, drizzle_orm_1.relations)(exports.tournamentPlayers, ({ one }) => ({
    tournament: one(exports.tournaments, { fields: [exports.tournamentPlayers.tournamentId], references: [exports.tournaments.id] }),
    user: one(exports.users, { fields: [exports.tournamentPlayers.userId], references: [exports.users.id] }),
}));
exports.tournamentMatchesRelations = (0, drizzle_orm_1.relations)(exports.tournamentMatches, ({ one }) => ({
    tournament: one(exports.tournaments, { fields: [exports.tournamentMatches.tournamentId], references: [exports.tournaments.id] }),
    player1: one(exports.tournamentPlayers, { fields: [exports.tournamentMatches.player1Id], references: [exports.tournamentPlayers.id] }),
    player2: one(exports.tournamentPlayers, { fields: [exports.tournamentMatches.player2Id], references: [exports.tournamentPlayers.id] }),
}));
exports.auctionsRelations = (0, drizzle_orm_1.relations)(exports.auctions, ({ one, many }) => ({
    event: one(exports.events, { fields: [exports.auctions.eventId], references: [exports.events.id] }),
    lots: many(exports.auctionLots),
}));
exports.auctionLotsRelations = (0, drizzle_orm_1.relations)(exports.auctionLots, ({ one, many }) => ({
    auction: one(exports.auctions, { fields: [exports.auctionLots.auctionId], references: [exports.auctions.id] }),
    winner: one(exports.users, { fields: [exports.auctionLots.winnerId], references: [exports.users.id] }),
    bids: many(exports.auctionBids),
}));
exports.auctionBidsRelations = (0, drizzle_orm_1.relations)(exports.auctionBids, ({ one }) => ({
    lot: one(exports.auctionLots, { fields: [exports.auctionBids.lotId], references: [exports.auctionLots.id] }),
    user: one(exports.users, { fields: [exports.auctionBids.userId], references: [exports.users.id] }),
}));
exports.eventParticipantsRelations = (0, drizzle_orm_1.relations)(exports.eventParticipants, ({ one }) => ({
    event: one(exports.events, { fields: [exports.eventParticipants.eventId], references: [exports.events.id] }),
    user: one(exports.users, { fields: [exports.eventParticipants.userId], references: [exports.users.id] }),
}));
//# sourceMappingURL=schema.js.map