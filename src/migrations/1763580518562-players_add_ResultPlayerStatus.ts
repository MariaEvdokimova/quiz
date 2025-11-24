import { MigrationInterface, QueryRunner } from "typeorm";

export class PlayersAddResultPlayerStatus1763580518562 implements MigrationInterface {
    name = 'PlayersAddResultPlayerStatus1763580518562'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."players_status_enum" AS ENUM('win', 'lose', 'drow')`);
        await queryRunner.query(`ALTER TABLE "players" ADD "status" "public"."players_status_enum"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "players" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."players_status_enum"`);
    }

}
