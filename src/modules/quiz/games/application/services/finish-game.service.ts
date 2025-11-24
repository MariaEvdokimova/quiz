import { Injectable } from "@nestjs/common";
import { PlayerAnswersInfoView } from "../../dto/player-answers-info.dto";
import { PlayersRepository } from "../../infrastructure/players.repository";
import { GamesRepository } from "../../infrastructure/games.repository";
import { StatisticsRepository } from "../../infrastructure/statistics.reposiory";
import { Statistic } from "../../domain/entities/statistic.entity";

@Injectable()
export class FinishGameService {
   constructor(
    private readonly playersRepository: PlayersRepository,
    private readonly gamesRepository: GamesRepository,
    private readonly statisticsRepository: StatisticsRepository,
  ) {}

  async finishGame({ playersInfo, gameId }: { playersInfo: PlayerAnswersInfoView[], gameId: number }): Promise<void> {
    const minLastCreatedAt = Math.min(
      ...playersInfo.map(p => new Date(p.lastCreatedAt).getTime())
    );
    
    const bonusPlayer = playersInfo.find( p => p.cntCorrectAnswers > 0  &&
      new Date(p.lastCreatedAt).getTime() === minLastCreatedAt
    );
       
    if (bonusPlayer){ 
      await this.playersRepository.addScore( bonusPlayer.playerId );
      bonusPlayer.cntCorrectAnswers += 1;
    }
    
    await this.gamesRepository.changeStatusOnFinished( gameId );
    await this.updateStatistics( playersInfo );
  }

  private async updateStatistics( players: PlayerAnswersInfoView[] ): Promise<void> {
    const userIds = players.map( ({ userId }) => userId ); 
    const statistics = await this.statisticsRepository.getStatisticsByUserIds( userIds );

    // определяем максимум / минимум очков для wins/losses/draws 
    const scores = players.map(p => p.cntCorrectAnswers);
    const maxScore = Math.max(...scores);
    const minScore = Math.min(...scores);

    //создаём Map для быстрого поиска статистики
    const statisticsMap = new Map(statistics.map(s => [s.userId, s]));

    const updatedStatistics: Statistic[] = [];

    for (const p of players) {
      const { userId, cntCorrectAnswers } = p;

      let wins = 0, losses = 0, draws = 0;
      if (cntCorrectAnswers === maxScore && maxScore !== minScore) {
        wins = 1;
      } else if (cntCorrectAnswers === minScore && maxScore !== minScore) {
        losses = 1;
      } else if (maxScore === minScore) {
        draws = 1;
      }

      let stat = statisticsMap.get(userId);

      if (!stat) {
        stat = Statistic.create({
          userId,
          sumScore: cntCorrectAnswers,
          avgScores: cntCorrectAnswers,
          gamesCount: 1,
          winsCount: wins,
          lossesCount: losses,
          drawsCount: draws
        });
        updatedStatistics.push(stat);
        continue;
      }
      stat.sumScore += cntCorrectAnswers;
      stat.gamesCount += 1;
      stat.avgScores = Number( (stat.sumScore / stat.gamesCount).toFixed(2) );
      stat.winsCount += wins;
      stat.lossesCount += losses;
      stat.drawsCount += draws;

      updatedStatistics.push(stat);
    }

    await this.statisticsRepository.saveMany(updatedStatistics);
  }
}
