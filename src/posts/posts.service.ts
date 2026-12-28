import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { relations } from '../db/relations.js';
import { NewPost, Posts, posts } from '../db/postSchema.js';

const publicColumns = { id: posts.id, content: posts.content, published: posts.published, timestamp: posts.timestamp };

@Injectable()
export class PostsService {
  constructor(
    @InjectDrizzle() private readonly db: NodePgDatabase<typeof relations>,
  ) {}

  async getPosts(): Promise<Omit<Posts, 'userId'>[]> {
    return this.db.query.posts.findMany({ with: {user: true} })
  }

  async create(post: NewPost): Promise<Omit<Posts, 'userId'>> {
    const [newPost] = await this.db.insert(posts).values(post).returning(publicColumns);

    if (!newPost) {
      throw new InternalServerErrorException('Failed to create post');
    }
    return newPost;
  }
}
