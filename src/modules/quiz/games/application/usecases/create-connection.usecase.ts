import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";
import { Game } from "../../domain/entities/game.entity";
import { PlayersRepository } from "../../infrastructure/players.repository";
import { Player } from "../../domain/entities/player.entity";
import { UseTransaction } from "@src/core/decorators/db/use-transaction.decorator";
import { GameConnectionService } from "../services/game-connection.service";
import { DataSource } from "typeorm";

export class CreateConnectionCommand {
  constructor(public userId: number) {}
}

@CommandHandler(CreateConnectionCommand)
export class CreateConnectionUseCase
  implements ICommandHandler<CreateConnectionCommand, Game>
{
  constructor(
    private readonly dataSource: DataSource, //т.к. в @UseTransaction() нужен DataSource
    private readonly playersRepository: PlayersRepository,
    private gameConnectionService: GameConnectionService,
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

      const game = await this.gameConnectionService.findOrCreateGame();

      const player = Player.create({ userId, gameId: game.id });      
      await this.playersRepository.save( player );

      return game;
  }
}
