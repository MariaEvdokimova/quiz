import { DataSource, EntityManager } from 'typeorm';

interface TransactionalRepo {
  setManager(manager: EntityManager | null): void;
} 

export function UseTransaction() {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      const dataSource: DataSource = this.dataSource;

      const queryRunner = dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();
      const manager: EntityManager = queryRunner.manager;

      try {
        // Подменяем менеджеры у репозиториев
        for (const prop of Object.values(this)) {
          if ((prop as TransactionalRepo)?.setManager) {
            (prop as TransactionalRepo).setManager(manager);
          }
        }

        const result = await originalMethod.apply(this, args);

        await queryRunner.commitTransaction();
        return result;

      } catch (e) {
        await queryRunner.rollbackTransaction();
        throw e;
      } finally {
        // Возвращаем менеджеры в нормальный режим
        for (const prop of Object.values(this)) {
          if ((prop as TransactionalRepo)?.setManager) {
            (prop as TransactionalRepo).setManager(null);
          }
        }

        await queryRunner.release();
      }
    };

    return descriptor;
  };
}
