import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";
import { Game, GameStatus } from "../domain/entities/game.entity";
import { GetMyGamesQueryParams } from "../api/input-dto/get-my-games-query-params.input-dto";
import { GamesSortBy } from "../api/input-dto/games-sort-by";

@Injectable()
export class GamesRepository {
  constructor(
    @InjectRepository( Game )
    private game: Repository<Game>,
  ) {}
 
  private manager: EntityManager | null = null;

  setManager(manager: EntityManager | null) {
    this.manager = manager;
  }

  private get repo() {
    return this.manager ? this.manager.getRepository(Game) : this.game;
  }
  
  async save(dto: Game): Promise<Game> {
    return await this.repo.save( dto );
  }

  async changeStatusOnFinished( id: number ) {
    await this.repo.update(
      { id },
      { 
        status: GameStatus.Finished,
        finishGameDate: new Date()
      }
    );
  }

  async findPendingGame(): Promise<Game | null> {
    return this.repo.findOne({
      where: {
        status: GameStatus.PendingSecondPlayer
      }
    })
  }

  async findActiveGameIds(): Promise<number[]>{
    const result = await this.repo
      .createQueryBuilder('g')
      .select('g.id','id')
      .where( 'status = :status', { status: GameStatus.Active })
      .getRawMany()

    return result.map( r => r.id )
  }

  async getById(id: number): Promise<Game | null> {
    return this.repo.findOneBy({id});
  }

  async getActiveGameForUser( userId: number ): Promise< Game | null >{
    return this.repo
      .createQueryBuilder('g')
      .innerJoin('g.players', 'p', 'p.userId = :userId', { userId })
      .where('g.status IN (:...statuses)', { statuses: [GameStatus.PendingSecondPlayer, GameStatus.Active] })
      .getOne();    
  }

  async countGamesForUser( userId: number ): Promise<number> {
    return this.repo.count({
      where: {
        players: {
          userId,
        }
      }
    });
  }

  async getAll( query: GetMyGamesQueryParams, userId: number ) {
    const sortColumns = { 
      [GamesSortBy.PairCreatedDate]: 'g."createdAt"',
      [GamesSortBy.Status]: 'g."status"',
      [GamesSortBy.StartGameDate]: 'g."startGameDate"',
      [GamesSortBy.FinishGameDate]: 'g."finishGameDate"'
    };
    const sortBy = sortColumns[query.sortBy] ?? 'g."createdAt"';
    const sortDirection = query.sortDirection?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const gamesSelectQueryBuilder = this.repo
      .createQueryBuilder('g')
      .innerJoin('g.players', 'p', 'p.userId = :userId', { userId })
      .select([
        'g.id AS id',
        'g.status AS status',
        'g."createdAt" AS "pairCreatedDate"',
        'g."startGameDate" AS "startGameDate"',
        'g."finishGameDate" AS "finishGameDate"'
      ])
      .orderBy( sortBy, sortDirection )
      .limit( query.pageSize )
      .offset( query.calculateSkip() )

      if ( sortBy !== 'g."createdAt"' ) {
        gamesSelectQueryBuilder.addOrderBy( 'g."createdAt"', 'DESC')
      }

      const countQueryBuilder = this.repo
        .createQueryBuilder('g')
        .innerJoin('g.players', 'p', 'p.userId = :userId', { userId })
        .select('COUNT(DISTINCT g.id)', 'total');

    const [ raw, totalCount ] = await Promise.all([
      gamesSelectQueryBuilder.getRawMany(),
      countQueryBuilder.getRawOne<{ total: string }>()
    ]);

    return {
      items: raw,
      totalCount: Number( totalCount?.total ?? 0 ),
    }
  }
}
