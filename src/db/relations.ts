import { defineRelations } from 'drizzle-orm';
import { users } from './userSchema.js';
import { posts } from './postSchema.js';
import { profile } from './profileSchema.js';

export const relations = defineRelations({ users, posts, profile }, (r) => ({
  users: {
    posts: r.many.posts(),

    profile: r.one.profile({
      from: r.users.id,
      to: r.profile.userId,
      optional: false,
    }),
  },

  posts: {
    user: r.one.users ({
      from: r.posts.userId,
      to: r.users.id,
      optional: false,
    }),
  },

  profile: {
    user: r.one.users ({
      from: r.profile.userId,
      to: r.users.id,
    }),
  },
}));