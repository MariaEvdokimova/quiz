import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { GameViewDto } from "../../api/view-dto/game.view-dto";
import { GamesRepository } from "../../infrastructure/games.repository";
import { GameQuestionsRepository } from "../../infrastructure/game-questions.repository";
import { PlayersRepository } from "../../infrastructure/players.repository";
import { Game } from "../../domain/entities/game.entity";

export class GetGameByIdQuery {
  constructor(public game: Game) {}
}

@QueryHandler(GetGameByIdQuery)
export class GetGameByIdQueryHandler
  implements IQueryHandler<GetGameByIdQuery>
{
  constructor(
    private gameQuestionsRepository: GameQuestionsRepository,
    private playersRepository: PlayersRepository,
  ) {}

  async execute({ game }: GetGameByIdQuery): Promise<GameViewDto> {
    const questions = await this.gameQuestionsRepository.getQuestionsViewDtoByGameId( game.id );
    const players = await this.playersRepository.getPlayersByGameId( game.id );
    return GameViewDto.mapToView({ gameDto: game, questionsDto: questions, playersDto: players });
  }
}
