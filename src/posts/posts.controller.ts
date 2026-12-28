import { Body, Controller, Get, Post } from '@nestjs/common';
import { PostsService } from './posts.service.js';
import { Posts } from '../db/postSchema.js';
import { CreatePostDto } from './dto/create-post.dto.js';

@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  async getPosts(): Promise<Omit<Posts, 'userId'>[]> {
    return this.postsService.getPosts();
  }

  @Post()
  async create(@Body() createPostDto: CreatePostDto) : Promise<Omit<Posts, 'userId'>> {
    return this.postsService.create(createPostDto);
  }
}
