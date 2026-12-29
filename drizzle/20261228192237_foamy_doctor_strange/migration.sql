CREATE TABLE "profile" (
	"id" serial PRIMARY KEY,
	"age" smallint NOT NULL,
	"biography" varchar NOT NULL,
	"userId" integer
);
--> statement-breakpoint
ALTER TABLE "profile" ADD CONSTRAINT "profile_userId_users_id_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id");