import { Statistic } from "../../domain/entities/statistic.entity";
import { StatisticViewDto } from "./my-statistic.view-dto";

export class TopGamePlayerViewDto extends StatisticViewDto {
  player: {
    id:	string;
    login:	string;
  }
 
  static mapToView( dto: Statistic ): TopGamePlayerViewDto {
    const statistic = new TopGamePlayerViewDto();
    statistic.sumScore = dto?.sumScore ?? 0;
    statistic.avgScores = dto?.avgScores ?? 0;
    statistic.gamesCount = dto?.gamesCount ?? 0;
    statistic.winsCount = dto?.winsCount ?? 0;
    statistic.lossesCount = dto?.lossesCount ?? 0;
    statistic.drawsCount = dto?.drawsCount ?? 0;
    statistic.player = {
      id:	dto?.userId.toString() ?? '',
      login: dto?.user?.login ?? '',
    }
    return statistic;
  }
}