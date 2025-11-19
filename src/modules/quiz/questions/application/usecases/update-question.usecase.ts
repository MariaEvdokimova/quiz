import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { QuestionsRepository } from "../../infrastructure/questions.repository";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";
import { UpdateQuestionInputDto } from "../../dto/update-question.dto";

export class UpdateQuestionCommand {
  constructor(
    public id: number, 
    public dto: UpdateQuestionInputDto
  ) {}
}

@CommandHandler(UpdateQuestionCommand)
export class UpdateQuestionUseCase
  implements ICommandHandler<UpdateQuestionCommand>
{
  constructor(
    private questionsRepository: QuestionsRepository,
  ) {}

  async execute({ id, dto }: UpdateQuestionCommand) {
    const question = await this.questionsRepository.findOrNotFoundFail( id );
    
    if ( question.published === true) {
      throw new DomainException({
        code: DomainExceptionCode.BadRequest,
        message: 'property published is true',  
        extensions: [{
            message: 'property published is true',
            field: 'published'
          }]      
      })
    }

    question.body = dto.body;
    question.correctAnswers = dto.correctAnswers;

    await this.questionsRepository.save( question );
    return;
  }
}
