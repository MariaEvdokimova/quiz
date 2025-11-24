import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";
import { GameStatus } from "../domain/entities/game.entity";
import { Player } from "../domain/entities/player.entity";
import { PlayerViewDto } from "../dto/player-view.dto";

@Injectable()
export class PlayersRepository {
  constructor(
    @InjectRepository( Player )
    private player: Repository<Player>
  ) {}

  private manager: EntityManager | null = null;

  setManager(manager: EntityManager | null) {
    this.manager = manager;
  }

  private get repo() {
    return this.manager ? this.manager.getRepository(Player) : this.player;
  }

  async save(dto: Player): Promise<Player> {
    return await this.repo.save( dto );
  }

  async addScore( id: number ) {
    await this.repo.increment({ id }, 'score', 1);
  }

  async checkUserConnectioned( userId: number ): Promise<boolean> {
    const result = await this.repo
      .createQueryBuilder('p')
      .innerJoin('p.game', 'g')
      .where('p."userId" = :userId', { userId })
      .andWhere('g.status IN (:...statuses)', { statuses: [GameStatus.Active, GameStatus.PendingSecondPlayer] })
      .getRawOne<{ status: GameStatus }>()

    return !!result;
  }

  async findPlayerInActiveGame( id: number ): Promise<Player | null> {
    return this.repo
      .createQueryBuilder('p')
      .innerJoin('p.game', 'g')
      .where('p."userId" = :userId', { userId: id })
      .andWhere('g.status = :status', { status: GameStatus.Active })
      .getOne()
  }

  async getPlayersByGameId( id: number ): Promise< PlayerViewDto[] > {
    return this.repo
      .createQueryBuilder('p')
      .leftJoin('p.user', 'u')
      .leftJoin('p.answers', 'a')
      .select([
        'u.id AS id', 
        'u.login AS login',
        'p.score AS score',
        `COALESCE( 
          JSONB_AGG(
            JSON_BUILD_OBJECT(
              'questionId', a."questionId", 
              'answerStatus', a."status", 
              'addedAt', a."createdAt"
            )
            ORDER BY a."createdAt" ASC
          ) FILTER (WHERE a.id IS NOT NULL), 
          '[]'
        ) AS answers`
      ])
      .where('p.gameId = :gameId', { gameId: id })
      .groupBy('p.id, u.id')
      .orderBy('p."createdAt"', 'ASC')
      .getRawMany()
  }

  async getAllByGameIds( gameIds: number[] ): Promise<({ gameId: number } & PlayerViewDto)[]> {
    return this.repo
      .createQueryBuilder('p')
      .leftJoin('p.user', 'u')
      .leftJoin('p.answers', 'a')
      .select([
        'p."gameId" AS "gameId"',
        'u.id AS id', 
        'u.login AS login',
        'p.score AS score',
        `COALESCE( 
          JSONB_AGG(
            JSON_BUILD_OBJECT(
              'questionId', a."questionId", 
              'answerStatus', a."status", 
              'addedAt', a."createdAt"
            )
            ORDER BY a."createdAt" ASC
          ) FILTER (WHERE a.id IS NOT NULL), 
          '[]'
        ) AS answers`
      ])
      .where('p."gameId" IN (:...gameIds)', { gameIds })
      .groupBy('p.id, u.id, p."gameId"')
      .orderBy('p."createdAt"', 'ASC')
      .getRawMany()
  }

}