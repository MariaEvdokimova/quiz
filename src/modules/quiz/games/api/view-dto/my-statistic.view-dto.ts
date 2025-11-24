import { Statistic } from "../../domain/entities/statistic.entity";

export class StatisticViewDto {
  sumScore: number;
  avgScores: number;
  gamesCount: number;
  winsCount: number;
  lossesCount: number;
  drawsCount: number;
 
  static mapToView( dto: Statistic | null): StatisticViewDto {
    const statistic = new StatisticViewDto();
    statistic.sumScore = dto?.sumScore ?? 0;
    statistic.avgScores = dto?.avgScores ?? 0;
    statistic.gamesCount = dto?.gamesCount ?? 0;
    statistic.winsCount = dto?.winsCount ?? 0;
    statistic.lossesCount = dto?.lossesCount ?? 0;
    statistic.drawsCount = dto?.drawsCount ?? 0;
    return statistic;
  }
}
