import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Player } from "../../domain/entities/player.entity";
import { Repository } from "typeorm";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";

@Injectable()
export class PlayerQueryRepository {
  constructor(
    @InjectRepository( Player )
    private player: Repository<Player>
  ) {}

  async getPlayerInGameOrForbiddenFail (
    { 
      userId, 
      gameId 
    }: { userId: number, gameId: number }
  ): Promise<Player> {
    const result = await this.player.findOne({
      where: {
        userId: userId, 
        gameId
      }
    });

    if ( !result) {
      throw new DomainException({
        code: DomainExceptionCode.Forbidden,
        message: 'Forbidden',
      }); 
    }
  
    return result;
  }
}