import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateQuestionsTable1762203883941 implements MigrationInterface {
    name = 'CreateQuestionsTable1762203883941'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "questions" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "body" character varying(500) COLLATE "C" NOT NULL, "correctAnswers" character varying array COLLATE "C" NOT NULL, "published" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_08a6d4b0f49ff300bf3a0ca60ac" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "questions"`);
    }

}
