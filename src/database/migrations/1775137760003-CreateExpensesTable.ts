import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateExpensesTable1775137760003 implements MigrationInterface {
  name = 'CreateExpensesTable1775137760003';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."expenses_category_enum" AS ENUM('food', 'transport', 'accommodation', 'entertainment', 'utilities', 'health', 'other')`,
    );
    await queryRunner.query(
      `CREATE TABLE "expenses" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying(255) NOT NULL,
        "description" text,
        "amount" numeric(10,2) NOT NULL,
        "category" "public"."expenses_category_enum" NOT NULL DEFAULT 'other',
        "date" date NOT NULL,
        "userId" uuid NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_expenses" PRIMARY KEY ("id")
      )`,
    );
    await queryRunner.query(
      `ALTER TABLE "expenses" ADD CONSTRAINT "FK_expenses_userId" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "expenses" DROP CONSTRAINT "FK_expenses_userId"`,
    );
    await queryRunner.query(`DROP TABLE "expenses"`);
    await queryRunner.query(
      `DROP TYPE "public"."expenses_category_enum"`,
    );
  }
}
