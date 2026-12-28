import { integer, pgTable, serial, smallint, varchar } from 'drizzle-orm/pg-core';
import { users } from './userSchema.js';

export const profile = pgTable("profile", {
  id: serial('id').primaryKey(),
  age: smallint('age').notNull(),
  biography: varchar('biography').notNull(),
  userId: integer('userId').notNull().unique()
    .references(() => users.id)
})

export type Profile = typeof profile.$inferSelect;
export type NewProfile = typeof profile.$inferInsert;