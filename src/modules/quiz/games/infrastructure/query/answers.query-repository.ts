import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Answer } from "../../domain/entities/answer.entity";
import { AnswerViewDto } from "../../api/view-dto/answer.view-dto";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";

@Injectable()
export class AnswersQueryRepository {
  constructor(
    @InjectRepository( Answer )
    private answer: Repository<Answer>
  ) {}

  async getByIdOrNotFoundFail ( id: number ): Promise< AnswerViewDto >{
    const result = await this.answer.findOneBy({ id });

    if ( !result) {
      throw new DomainException({
        code: DomainExceptionCode.NotFound,
        message: 'not found',
      }); 
    }

    return AnswerViewDto.mapToView( result );
  }
}