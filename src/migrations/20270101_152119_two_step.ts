import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."users" ADD COLUMN "two_step_on" boolean DEFAULT false;
  ALTER TABLE "cms"."users" ADD COLUMN "two_step_secret" varchar;
  ALTER TABLE "cms"."users" ADD COLUMN "two_step_pending" varchar;
  ALTER TABLE "cms"."users" ADD COLUMN "two_step_last_slot" numeric;
  ALTER TABLE "cms"."users" ADD COLUMN "two_step_recovery" jsonb;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "cms"."users" DROP COLUMN "two_step_on";
  ALTER TABLE "cms"."users" DROP COLUMN "two_step_secret";
  ALTER TABLE "cms"."users" DROP COLUMN "two_step_pending";
  ALTER TABLE "cms"."users" DROP COLUMN "two_step_last_slot";
  ALTER TABLE "cms"."users" DROP COLUMN "two_step_recovery";`)
}
