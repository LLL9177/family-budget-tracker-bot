import { MigrationInterface, QueryRunner } from "typeorm";

export class Migrations1788976481745 implements MigrationInterface {
    name = 'Migrations1788976481745'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_entity" ADD "timezone" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_entity" DROP COLUMN "timezone"`);
    }

}
