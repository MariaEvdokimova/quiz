import { MigrationInterface, QueryRunner } from "typeorm";

export class GameAddStartGameDate1762793951122 implements MigrationInterface {
    name = 'GameAddStartGameDate1762793951122'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "games" ADD "startGameDate" TIMESTAMP WITH TIME ZONE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "games" DROP COLUMN "startGameDate"`);
    }

}
