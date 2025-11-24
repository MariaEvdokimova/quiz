import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFinishGameDateForGame1763608255923 implements MigrationInterface {
    name = 'AddFinishGameDateForGame1763608255923'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "games" ADD "finishGameDate" TIMESTAMP WITH TIME ZONE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "games" DROP COLUMN "finishGameDate"`);
    }

}
