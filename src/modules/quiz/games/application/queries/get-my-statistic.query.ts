import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { StatisticViewDto } from "../../api/view-dto/my-statistic.view-dto";
import { StatisticQueryRepository } from "../../infrastructure/query/statistics.query-reposiory";

export class GetMyStatisticQuery {
  constructor(public userId: number) {}
}

@QueryHandler(GetMyStatisticQuery)
export class GetMyStatisticQueryHandler
  implements IQueryHandler<GetMyStatisticQuery>
{
  constructor(
    private statisticQueryRepository: StatisticQueryRepository,
  ) {}

  async execute({ userId }: GetMyStatisticQuery): Promise<StatisticViewDto> {
    return this.statisticQueryRepository.getStatisticByUserId( userId );
  }
}
