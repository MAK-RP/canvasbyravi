import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."articles" ALTER COLUMN "topic" SET DATA TYPE text;
  DROP TYPE "cms"."enum_articles_topic";
  CREATE TYPE "cms"."enum_articles_topic" AS ENUM('finance-investing', 'business-management', 'governance-risk', 'fraud-information-security', 'philosophy-spirituality', 'yoga-fitness', 'learning-personal-growth');
  ALTER TABLE "cms"."articles" ALTER COLUMN "topic" SET DATA TYPE "cms"."enum_articles_topic" USING "topic"::"cms"."enum_articles_topic";
  ALTER TABLE "cms"."_articles_v" ALTER COLUMN "version_topic" SET DATA TYPE text;
  DROP TYPE "cms"."enum__articles_v_version_topic";
  CREATE TYPE "cms"."enum__articles_v_version_topic" AS ENUM('finance-investing', 'business-management', 'governance-risk', 'fraud-information-security', 'philosophy-spirituality', 'yoga-fitness', 'learning-personal-growth');
  ALTER TABLE "cms"."_articles_v" ALTER COLUMN "version_topic" SET DATA TYPE "cms"."enum__articles_v_version_topic" USING "version_topic"::"cms"."enum__articles_v_version_topic";
  ALTER TABLE "cms"."videos" ALTER COLUMN "topic" SET DATA TYPE text;
  DROP TYPE "cms"."enum_videos_topic";
  CREATE TYPE "cms"."enum_videos_topic" AS ENUM('finance-investing', 'business-management', 'governance-risk', 'fraud-information-security', 'philosophy-spirituality', 'yoga-fitness', 'learning-personal-growth');
  ALTER TABLE "cms"."videos" ALTER COLUMN "topic" SET DATA TYPE "cms"."enum_videos_topic" USING "topic"::"cms"."enum_videos_topic";
  ALTER TABLE "cms"."_videos_v" ALTER COLUMN "version_topic" SET DATA TYPE text;
  DROP TYPE "cms"."enum__videos_v_version_topic";
  CREATE TYPE "cms"."enum__videos_v_version_topic" AS ENUM('finance-investing', 'business-management', 'governance-risk', 'fraud-information-security', 'philosophy-spirituality', 'yoga-fitness', 'learning-personal-growth');
  ALTER TABLE "cms"."_videos_v" ALTER COLUMN "version_topic" SET DATA TYPE "cms"."enum__videos_v_version_topic" USING "version_topic"::"cms"."enum__videos_v_version_topic";
  ALTER TABLE "cms"."submissions" ALTER COLUMN "topic" SET DATA TYPE text;
  DROP TYPE "cms"."enum_submissions_topic";
  CREATE TYPE "cms"."enum_submissions_topic" AS ENUM('finance-investing', 'business-management', 'governance-risk', 'fraud-information-security', 'philosophy-spirituality', 'yoga-fitness', 'learning-personal-growth');
  ALTER TABLE "cms"."submissions" ALTER COLUMN "topic" SET DATA TYPE "cms"."enum_submissions_topic" USING "topic"::"cms"."enum_submissions_topic";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."articles" ALTER COLUMN "topic" SET DATA TYPE text;
  DROP TYPE "cms"."enum_articles_topic";
  CREATE TYPE "cms"."enum_articles_topic" AS ENUM('finance', 'markets', 'security', 'spirituality', 'life');
  ALTER TABLE "cms"."articles" ALTER COLUMN "topic" SET DATA TYPE "cms"."enum_articles_topic" USING "topic"::"cms"."enum_articles_topic";
  ALTER TABLE "cms"."_articles_v" ALTER COLUMN "version_topic" SET DATA TYPE text;
  DROP TYPE "cms"."enum__articles_v_version_topic";
  CREATE TYPE "cms"."enum__articles_v_version_topic" AS ENUM('finance', 'markets', 'security', 'spirituality', 'life');
  ALTER TABLE "cms"."_articles_v" ALTER COLUMN "version_topic" SET DATA TYPE "cms"."enum__articles_v_version_topic" USING "version_topic"::"cms"."enum__articles_v_version_topic";
  ALTER TABLE "cms"."videos" ALTER COLUMN "topic" SET DATA TYPE text;
  DROP TYPE "cms"."enum_videos_topic";
  CREATE TYPE "cms"."enum_videos_topic" AS ENUM('finance', 'markets', 'security', 'spirituality', 'life');
  ALTER TABLE "cms"."videos" ALTER COLUMN "topic" SET DATA TYPE "cms"."enum_videos_topic" USING "topic"::"cms"."enum_videos_topic";
  ALTER TABLE "cms"."_videos_v" ALTER COLUMN "version_topic" SET DATA TYPE text;
  DROP TYPE "cms"."enum__videos_v_version_topic";
  CREATE TYPE "cms"."enum__videos_v_version_topic" AS ENUM('finance', 'markets', 'security', 'spirituality', 'life');
  ALTER TABLE "cms"."_videos_v" ALTER COLUMN "version_topic" SET DATA TYPE "cms"."enum__videos_v_version_topic" USING "version_topic"::"cms"."enum__videos_v_version_topic";
  ALTER TABLE "cms"."submissions" ALTER COLUMN "topic" SET DATA TYPE text;
  DROP TYPE "cms"."enum_submissions_topic";
  CREATE TYPE "cms"."enum_submissions_topic" AS ENUM('finance', 'markets', 'security', 'spirituality', 'life');
  ALTER TABLE "cms"."submissions" ALTER COLUMN "topic" SET DATA TYPE "cms"."enum_submissions_topic" USING "topic"::"cms"."enum_submissions_topic";`)
}
