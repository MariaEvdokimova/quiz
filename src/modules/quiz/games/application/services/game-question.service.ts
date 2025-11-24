import { Injectable } from '@nestjs/common';
import { DomainExceptionCode } from '@src/core/exceptions/domain-exception-codes';
import { DomainException } from '@src/core/exceptions/domain-exceptions';
import { GameQuestionsRepository } from '../../infrastructure/game-questions.repository';

@Injectable()
export class GameQuestionService {
  constructor(
      private readonly gameQuestionsRepository: GameQuestionsRepository,
    ) {}

  async getNextQuestionOrFail({ gameId, skip }: { gameId: number, skip: number}): Promise<number> {
    const questionId = await this.gameQuestionsRepository.getQuestionId({ gameId, skip });
    if ( !questionId ) {
      throw new DomainException({ code: DomainExceptionCode.InternalServerError, message: 'No question' });
    }
    
    return questionId;
  }

}