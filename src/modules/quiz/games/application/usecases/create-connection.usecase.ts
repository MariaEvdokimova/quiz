import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { GamesRepository } from "../../infrastructure/games.repository";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";
import { Game, GameStatus } from "../../domain/entities/game.entity";
import { QuestionsRepository } from "@src/modules/quiz/questions/infrastructure/questions.repository";
import { PlayersRepository } from "../../infrastructure/players.repository";
import { GameQuestionsRepository } from "../../infrastructure/game-questions.repository";
import { GameQuestion } from "../../domain/entities/game-question.entity";
import { Player } from "../../domain/entities/player.entity";
import { UseTransaction } from "@src/core/decorators/db/use-transaction.decorator";
import { DataSource } from "typeorm";

export class CreateConnectionCommand {
  constructor(public userId: number) {}
}

@CommandHandler(CreateConnectionCommand)
export class CreateConnectionUseCase
  implements ICommandHandler<CreateConnectionCommand, Game>
{
  constructor(
    private readonly dataSource: DataSource,
    private readonly gamesRepository: GamesRepository,
    private readonly questionsRepository: QuestionsRepository,
    private readonly playersRepository: PlayersRepository,
    private readonly gameQuestionsRepository: GameQuestionsRepository,
  ) {}

  @UseTransaction()
  async execute({ userId }: CreateConnectionCommand): Promise<Game> {
      const isPlayerConnected = await this.playersRepository.checkUserConnectioned( userId );
      if ( isPlayerConnected ) {
        throw new DomainException({
          code: DomainExceptionCode.Forbidden,
          message: 'Forbidden'
        });
      }

      let game: Game | null;
      game = await this.gamesRepository.findPendingGame();

      if ( game ) {
        game.status = GameStatus.Active;
        game.startGameDate = new Date();
        await this.gamesRepository.save( game );

        const randomQuestions = await this.questionsRepository.getRundomFiveQuestions();
        if ( randomQuestions.length < 5 ) {
            throw new DomainException({
            code: DomainExceptionCode.InternalServerError,
            message: 'InternalServerError: Not enought questions'
          });
        }

        const gameQuestions = randomQuestions.map( questionId =>
          GameQuestion.create({
            gameId: game!.id,
            questionId,
          }),
        );
        await this.gameQuestionsRepository.saveMany( gameQuestions );
      } else {
        const newGame = Game.create();
        game = await this.gamesRepository.save( newGame );
      }

      const player = Player.create({
        userId: userId,
        gameId: game.id
      });
      
      await this.playersRepository.save( player );
      return game;
  }
}
