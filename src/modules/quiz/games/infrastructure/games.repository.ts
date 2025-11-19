import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";
import { Game, GameStatus } from "../domain/entities/game.entity";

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
    await this.repo.update({ id }, { status: GameStatus.Finished })
  }

  async findPendingGame(): Promise<Game | null> {
    return this.repo.findOne({
      where: {
        status: GameStatus.PendingSecondPlayer
      }
    })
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
}
