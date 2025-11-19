import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { GameViewDto } from "../../api/view-dto/game.view-dto";
import { GamesRepository } from "../../infrastructure/games.repository";
import { GameQuestionsRepository } from "../../infrastructure/game-questions.repository";
import { PlayersRepository } from "../../infrastructure/players.repository";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";

export class GetMyCurrentGameQuery {
  constructor(public userId: number) {}
}

@QueryHandler(GetMyCurrentGameQuery)
export class GetMyCurrentGameQueryHandler
  implements IQueryHandler<GetMyCurrentGameQuery>
{
  constructor(
    private gamesRepository: GamesRepository,
    private gameQuestionsRepository: GameQuestionsRepository,
    private playersRepository: PlayersRepository,
  ) {}

  async execute({ userId }: GetMyCurrentGameQuery): Promise<GameViewDto> {
  const game = await this.gamesRepository.getActiveGameForUser( userId );
    
  if ( !game) {
    throw new DomainException({
      code: DomainExceptionCode.NotFound,
      message: 'not found',
    }); 
  }

  const questions = await this.gameQuestionsRepository.getQuestionsViewDtoByGameId( game.id );
  const players = await this.playersRepository.getPlayersByGameId( game.id );

    return GameViewDto.mapToView({ gameDto: game, questionsDto: questions, playersDto: players });
  }
}
