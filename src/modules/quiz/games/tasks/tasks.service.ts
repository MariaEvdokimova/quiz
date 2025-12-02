import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { AnswersRepository } from '../infrastructure/answers.repository';
import { FinishGameService } from '../application/services/finish-game.service';
import { GameQuestionService } from '../application/services/game-question.service';
import { GamesRepository } from '../infrastructure/games.repository';
import { Answer, AnswerStatus } from '../domain/entities/answer.entity';
import { PlayersRepository } from '../infrastructure/players.repository';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);
  constructor(
     // private readonly dataSource: DataSource, //т.к. в @UseTransaction() нужен DataSource
      private readonly gamesRepository: GamesRepository,
      private readonly playersRepository: PlayersRepository,
      private readonly answersRepository: AnswersRepository,    
      private finishGameService:FinishGameService,
      private gameQuestionService: GameQuestionService,
    ) {}

  @Cron('* * * * * *')
  async checkAllGames() {
    this.logger.debug('Called when the second is 10');
    console.log('Called when the second is 10');

    try {
      const activeGamesIds = await this.gamesRepository.findActiveGameIds();
      if ( activeGamesIds.length === 0 ) return;

      const playersInfo = await this.playersRepository.getPlayersAnsweredQuestions( activeGamesIds );
      const map = new Map<number, typeof playersInfo>();
          for (const player of playersInfo) {
            if (!map.has(player.gameId)) map.set(player.gameId, []);
            map.get(player.gameId)!.push(player);
          }

      for (const [gameId, players] of map.entries()) {
        const finishedPlayer = players.find(p => p.cntAnswers === 5);
        if (!finishedPlayer || !finishedPlayer.isMoreThan10Sec  ) continue;

        const unfinishedPlayer = players.find(p => p.cntAnswers < 5);
        if (!unfinishedPlayer) continue;

        const missing = 5 - unfinishedPlayer.cntAnswers;
        const answers: Answer[] = [];

        for (let i = 0; i < missing; i++) {
          const questionId = await this.gameQuestionService.getNextQuestionOrFail({ gameId, skip: unfinishedPlayer.cntAnswers + i });

          answers.push(
            Answer.create({
              status: AnswerStatus.Incorrect,
              playerId: unfinishedPlayer.playerId,
              questionId
            })
          );
        }

        if (answers.length > 0) await this.answersRepository.saveMany( answers );
        const answersInfoAllPlayers = await this.answersRepository.getAnswersInfoAllPlayers( gameId );
        await this.finishGameService.finishGame({ playersInfo: answersInfoAllPlayers, gameId })
      }
    } catch (e) {
      this.logger.debug('Logged Error ', e);
    } 
  }
}