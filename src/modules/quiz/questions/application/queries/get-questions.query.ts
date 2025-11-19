import { IQueryHandler, QueryHandler } from "@nestjs/cqrs";
import { GetQuestionsQueryParams } from "../../api/input-dto/get-questions-query-params.input-dto";
import { QuestionsQueryRepository } from "../../infrastructure/query/questions.query-repository";

export class GetQuestionsQuery {
  constructor(public dto: GetQuestionsQueryParams) {}
}

@QueryHandler(GetQuestionsQuery)
export class GetQuestionsQueryHandler
  implements IQueryHandler<GetQuestionsQuery>
{
  constructor(private questionsQueryRepository: QuestionsQueryRepository) {}

  async execute({ dto }: GetQuestionsQuery) {
    return this.questionsQueryRepository.getAll( dto );
  }
}
