import { MigrationInterface, QueryRunner } from "typeorm";

export class Migrations1797543621180 implements MigrationInterface {
    name = 'Migrations1797543621180'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_entity" ALTER COLUMN "timezone" SET DEFAULT 'Europe/Berlin'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_entity" ALTER COLUMN "timezone" DROP DEFAULT`);
    }

}
