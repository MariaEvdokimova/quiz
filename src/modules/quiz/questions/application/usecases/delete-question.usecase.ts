import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { QuestionsRepository } from "../../infrastructure/questions.repository";

export class DeleteQuestionCommand {
  constructor(public questionId: number) {}
}

@CommandHandler(DeleteQuestionCommand)
export class DeleteQuestionUseCase
  implements ICommandHandler<DeleteQuestionCommand, void>
{
  constructor(private questionsRepository: QuestionsRepository) {}

  async execute({ questionId }: DeleteQuestionCommand): Promise<void> {
    await this.questionsRepository.findOrNotFoundFail( questionId );
    await this.questionsRepository.softDelete( questionId );
    return;
  }
}
