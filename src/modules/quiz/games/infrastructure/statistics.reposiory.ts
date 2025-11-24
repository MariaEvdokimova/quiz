import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, In, Repository } from "typeorm";
import { Statistic } from "../domain/entities/statistic.entity";

@Injectable()
export class StatisticsRepository {
  constructor(
    @InjectRepository( Statistic )
    private statistic: Repository<Statistic>
  ) {}

  private manager: EntityManager | null = null;

  setManager(manager: EntityManager | null) {
    this.manager = manager;
  }

  private get repo() {
    return this.manager ? this.manager.getRepository(Statistic) : this.statistic;
  }

  async saveMany( statistics: Statistic[] ): Promise<Statistic[]> {
    return await this.repo.save( statistics );
  }

  async getStatisticsByUserIds ( userIds: number[] ): Promise<Statistic[]> {
    return this.repo.find({ 
      where: {
        userId: In( userIds )
      }
    });
  }
}
