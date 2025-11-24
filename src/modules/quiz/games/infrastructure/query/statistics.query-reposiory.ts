import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Statistic } from "../../domain/entities/statistic.entity";
import { StatisticViewDto } from "../../api/view-dto/my-statistic.view-dto";
import { PaginatedViewDto } from "@src/core/dto/base.paginated.view-dto";
import { TopGamePlayerViewDto } from "../../api/view-dto/top-game-player.view-dto";
import { GetTopGamesQueryParams } from "../../api/input-dto/get-top-games-query-params.input-dto";
import { TopSortBy } from "../../api/input-dto/top-sort-by";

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

  async getAll ( query: GetTopGamesQueryParams ): Promise<PaginatedViewDto<TopGamePlayerViewDto[]>> {
    const topGamesQueryBuilder = this.statistic
      .createQueryBuilder('s')
      .leftJoinAndSelect('s.user', 'u');

    for (const sortItem of query.sort) {
        const [sortBy, direction] = sortItem.split(' ');
        const sortDirection = direction?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
        if (Object.values(TopSortBy).includes(sortBy as TopSortBy)) {
          topGamesQueryBuilder.addOrderBy(`s.${sortBy}`, sortDirection);
        }
    }

    const skip = query.calculateSkip();
    const take = query.pageSize;

    topGamesQueryBuilder.skip(skip).take(take);

    const [result, totalCount] = await topGamesQueryBuilder.getManyAndCount();

    const items = result.map(TopGamePlayerViewDto.mapToView);

    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    })
  }
}
