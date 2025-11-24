import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStatisticsTable1763671885774 implements MigrationInterface {
    name = 'AddStatisticsTable1763671885774'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "statistics" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "deletedAt" TIMESTAMP, "sumScore" integer NOT NULL DEFAULT '0', "avgScores" double precision NOT NULL DEFAULT '0', "gamesCount" integer NOT NULL DEFAULT '0', "winsCount" integer NOT NULL DEFAULT '0', "lossesCount" integer NOT NULL DEFAULT '0', "drawsCount" integer NOT NULL DEFAULT '0', "userId" integer NOT NULL, CONSTRAINT "REL_c9989a8e8506743633ba5e0aed" UNIQUE ("userId"), CONSTRAINT "PK_c3769cca342381fa827a0f246a7" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "players" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."players_status_enum"`);
        await queryRunner.query(`ALTER TABLE "statistics" ADD CONSTRAINT "FK_c9989a8e8506743633ba5e0aed0" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "statistics" DROP CONSTRAINT "FK_c9989a8e8506743633ba5e0aed0"`);
        await queryRunner.query(`CREATE TYPE "public"."players_status_enum" AS ENUM('win', 'lose', 'drow')`);
        await queryRunner.query(`ALTER TABLE "players" ADD "status" "public"."players_status_enum"`);
        await queryRunner.query(`DROP TABLE "statistics"`);
    }

}
