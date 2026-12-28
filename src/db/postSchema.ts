import {
  boolean,
  integer,
  pgTable,
  serial,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';
import { users } from './userSchema.js';

export const posts = pgTable('posts', {
  id: serial('id').primaryKey(),
  content: varchar('content').notNull(),
  published: boolean('published').notNull().default(false),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  userId: integer('user_id')
    .notNull()
    .references(() => users.id),
});

export type Posts = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;