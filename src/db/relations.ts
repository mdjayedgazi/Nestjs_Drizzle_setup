import { defineRelations } from 'drizzle-orm';
import { users } from './userSchema.js';
import { posts } from './postSchema.js';

export const relations = defineRelations({ users, posts}, (r) => ({
  users: {
    posts: r.many.posts(),
  },
  posts: {
    user: r.one.users ({
      from: r.posts.userId,
      to: r.users.id,
      optional: false,
    }),
  },
}));