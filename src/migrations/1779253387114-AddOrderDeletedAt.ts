import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOrderDeletedAt1779253387114 implements MigrationInterface {
    name = 'AddOrderDeletedAt1779253387114'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "orders" ADD "deleted_at" TIMESTAMP WITH TIME ZONE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "orders" DROP COLUMN "deleted_at"`);
    }

}
