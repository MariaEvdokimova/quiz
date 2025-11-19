import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { UpdateQuestionStatusDto } from "../../dto/update-question-status.dto";
import { QuestionsRepository } from "../../infrastructure/questions.repository";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";

export class UpdateQuestionStatusCommand {
  constructor(
    public id: number, 
    public dto: UpdateQuestionStatusDto
  ) {}
}

@CommandHandler(UpdateQuestionStatusCommand)
export class UpdateQuestionStatusUseCase
  implements ICommandHandler<UpdateQuestionStatusCommand>
{
  constructor(
    private questionsRepository: QuestionsRepository,
  ) {}

  async execute({ id, dto }: UpdateQuestionStatusCommand) {
    const question = await this.questionsRepository.findOrNotFoundFail( id );
    
    if ( question.correctAnswers.length === 0 && dto.published === true) {
      throw new DomainException({
        code: DomainExceptionCode.BadRequest,
        message: 'question doesnt have correct answers' ,  
        extensions: [{
            message: 'question doesnt have correct answers',
            field: 'correctAnswers'
          }]         
      })
    }

    question.published = dto.published;
      
    await this.questionsRepository.save( question );
    return;
  }
}
