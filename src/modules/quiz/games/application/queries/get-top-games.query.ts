import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { StatisticQueryRepository } from "../../infrastructure/query/statistics.query-reposiory";
import { GetTopGamesQueryParams } from "../../api/input-dto/get-top-games-query-params.input-dto";
import { PaginatedViewDto } from "@src/core/dto/base.paginated.view-dto";
import { TopGamePlayerViewDto } from "../../api/view-dto/top-game-player.view-dto";

export class GetTopGamesQuery {
  constructor(
    public query: GetTopGamesQueryParams
  ) {}
}

@QueryHandler(GetTopGamesQuery)
export class GetTopGamesQueryHandler
  implements IQueryHandler<GetTopGamesQuery>
{
  constructor(
    private statisticQueryRepository: StatisticQueryRepository,
  ) {}

  async execute({ query }: GetTopGamesQuery): Promise<PaginatedViewDto<TopGamePlayerViewDto[]>>{
    return this.statisticQueryRepository.getAll( query );
  }
}
