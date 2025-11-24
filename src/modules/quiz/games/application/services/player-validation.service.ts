import { Injectable } from '@nestjs/common';
import { DomainExceptionCode } from '@src/core/exceptions/domain-exception-codes';
import { DomainException } from '@src/core/exceptions/domain-exceptions';
import { PlayersRepository } from '../../infrastructure/players.repository';
import { AnswersRepository } from '../../infrastructure/answers.repository';
import { Player } from '../../domain/entities/player.entity';

@Injectable()
export class PlayerValidationService {
  constructor(
      private readonly playersRepository: PlayersRepository,
      private readonly answersRepository: AnswersRepository, 
    ) {}

  async validateAnswerAttempt( userId: number ): Promise<{ player: Player, answersCount: number }> {
    const player = await this.playersRepository.findPlayerInActiveGame( userId );
    if ( !player ) throw new DomainException({ code: DomainExceptionCode.Forbidden, message: 'Forbidden' });

    const answersCount = await this.answersRepository.countAnswersByPlayerId( player.id );
    if ( answersCount > 4 ) throw new DomainException({ code: DomainExceptionCode.Forbidden, message: 'Forbidden' });

    return { player, answersCount }
  }

}