ALTER TABLE "profile" ALTER COLUMN "userId" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD CONSTRAINT "profile_userId_key" UNIQUE("userId");