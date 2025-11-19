import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { CreateQuestionInputDto } from "../../api/input-dto/question.input-dto";
import { Question } from "../../domain/entities/question.entity";
import { QuestionsRepository } from "../../infrastructure/questions.repository";

export class CreateQuestionCommand {
  constructor(public dto: CreateQuestionInputDto) {}
}

@CommandHandler(CreateQuestionCommand)
export class CreateQuestionUseCase
  implements ICommandHandler<CreateQuestionCommand, number>
{
  constructor(
    private readonly questinsRepository: QuestionsRepository,
  ) {}

  async execute({ dto }: CreateQuestionCommand): Promise<number> {
    const question = Question.create( dto );
    const questionCreated = await this.questinsRepository.save( question );

    return questionCreated.id;
  }
}
