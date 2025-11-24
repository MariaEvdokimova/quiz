import { Injectable } from '@nestjs/common';
import { DomainExceptionCode } from '@src/core/exceptions/domain-exception-codes';
import { DomainException } from '@src/core/exceptions/domain-exceptions';
import { Game, GameStatus } from '../../domain/entities/game.entity';
import { GamesRepository } from '../../infrastructure/games.repository';
import { QuestionsRepository } from '@src/modules/quiz/questions/infrastructure/questions.repository';
import { GameQuestionsRepository } from '../../infrastructure/game-questions.repository';
import { GameQuestion } from "../../domain/entities/game-question.entity";

@Injectable()
export class GameConnectionService {
  constructor(
      private readonly gamesRepository: GamesRepository,
      private readonly questionsRepository: QuestionsRepository, 
      private readonly gameQuestionsRepository: GameQuestionsRepository,
    ) {}

  async findOrCreateGame(): Promise<Game> {
    const game = await this.gamesRepository.findPendingGame();

    if (!game) {
      const newGame = Game.create();
      return this.gamesRepository.save( newGame );
    }

    game.status = GameStatus.Active;
    game.startGameDate = new Date();
    await this.gamesRepository.save( game );

    const randomQuestions = await this.questionsRepository.getRundomFiveQuestions();
    if ( randomQuestions.length < 5 ) {
        throw new DomainException({
        code: DomainExceptionCode.InternalServerError,
        message: 'InternalServerError: Not enough questions'
      });
    }

    const gameQuestions = randomQuestions.map( questionId =>
      GameQuestion.create({
        gameId: game.id,
        questionId,
      }),
    );
    await this.gameQuestionsRepository.saveMany( gameQuestions );
    return game;
  }

}