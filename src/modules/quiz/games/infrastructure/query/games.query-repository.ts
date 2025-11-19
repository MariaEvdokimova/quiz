import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";
import { Game } from "../../domain/entities/game.entity";

@Injectable()
export class GamesQueryRepository {
  constructor(
    @InjectRepository( Game )
    private game: Repository<Game>
  ) {}

  async getByIdOrNotFoundFail ( id: number ): Promise<Game> {
    const game = await this.game.findOneBy({id});
    
    if ( !game) {
      throw new DomainException({
        code: DomainExceptionCode.NotFound,
        message: 'not found',
      }); 
    }

    return game;
  }
}