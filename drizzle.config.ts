import 'dotenv/config';
import { defineConfig} from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: ['./src/db/userSchema.ts', './src/db/postSchema.ts', './src/db/profileSchema.ts'],
  out: './drizzle',
  dbCredentials: { url: process.env.DATABASE_URL!},
})