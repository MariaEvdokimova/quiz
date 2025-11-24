import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { GameViewDto } from "../../api/view-dto/game.view-dto";
import { GamesRepository } from "../../infrastructure/games.repository";
import { GameQuestionsRepository } from "../../infrastructure/game-questions.repository";
import { PlayersRepository } from "../../infrastructure/players.repository";
import { PaginatedViewDto } from "@src/core/dto/base.paginated.view-dto";
import { GetMyGamesQueryParams } from "../../api/input-dto/get-my-games-query-params.input-dto";

export class GetMyGamesQuery {
  constructor(
     public query: GetMyGamesQueryParams,
     public userId: number
    ) {}
}

@QueryHandler(GetMyGamesQuery)
export class GetMyGamesQueryHandler
  implements IQueryHandler<GetMyGamesQuery>
{
  constructor(
    private gamesRepository: GamesRepository,
    private gameQuestionsRepository: GameQuestionsRepository,
    private playersRepository: PlayersRepository,
  ) {}

  async execute({ query, userId }: GetMyGamesQuery): Promise<PaginatedViewDto<GameViewDto[]>> {
    const games = await this.gamesRepository.getAll( query, userId);
    const gameIds = games.items.map(({ id }) => id);

    if ( !gameIds.length ) {
      return PaginatedViewDto.mapToView({
        items: [],
        totalCount: 0,
        page: query.pageNumber,
        size: query.pageSize,
      });
    }

    const [gameQuestions, allPlayers] = await Promise.all([
      this.gameQuestionsRepository.getAllForExistingGames(gameIds),
      this.playersRepository.getAllByGameIds(gameIds)
    ]);

    const questionMap = new Map( gameQuestions.map( q => [ q.gameId, q.questions]));
    const playersMap = new Map<number, typeof allPlayers>(); 

    for (const player of allPlayers) {
      if (!playersMap.has(player.gameId)) playersMap.set(player.gameId, []);
      playersMap.get(player.gameId)!.push(player);
    }

    const items = games.items.map( game => {
      const players = playersMap.get(game.id) ?? [];
      const questions = questionMap.get( game.id );

      return {
        ...game,
        id: game.id.toString(),
        firstPlayerProgress: GameViewDto.mapToViewPlayer( players[0] ),
        secondPlayerProgress:  players[1] ? GameViewDto.mapToViewPlayer( players[1] ) : null,
        questions: questions ? GameViewDto.mapToViewQuestions( questions ) : null
      }
    })

    return PaginatedViewDto.mapToView({
      items,
      totalCount: games.totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }
}
