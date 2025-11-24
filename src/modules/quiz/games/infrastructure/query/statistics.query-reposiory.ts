import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Statistic } from "../../domain/entities/statistic.entity";
import { StatisticViewDto } from "../../api/view-dto/my-statistic.view-dto";

@Injectable()
export class StatisticQueryRepository {
  constructor(
    @InjectRepository( Statistic )
    private statistic: Repository<Statistic>
  ) {}

  async getStatisticByUserId ( userId: number ): Promise<StatisticViewDto> {
    const result = await this.statistic.findOneBy({ userId });
    return StatisticViewDto.mapToView( result );
  }
}
