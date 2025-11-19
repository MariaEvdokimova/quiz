import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Question } from "../../domain/entities/question.entity";
import { Repository } from "typeorm";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";
import { QuestionViewDto } from "../../api/view-dto/questions.view-dto";
import { GetQuestionsQueryParams } from "../../api/input-dto/get-questions-query-params.input-dto";
import { PaginatedViewDto } from "@src/core/dto/base.paginated.view-dto";

@Injectable()
export class QuestionsQueryRepository {
  constructor(
    @InjectRepository( Question )
    private question: Repository<Question>,
  ) {}

  async getByIdOrNotFoundFail(id: number): Promise<Question> {
    const result = await this.question.findOneBy({id});

    if ( !result) {
      throw new DomainException({
        code: DomainExceptionCode.NotFound,
        message: 'not found',
      }); 
    }
  
    return result;
  }

  async getToViewByIdOrNotFoundFail(id: number): Promise<QuestionViewDto> {
    const result = await this.getByIdOrNotFoundFail(id);
    return QuestionViewDto.mapToView( result );
  }

  async getAll(
    query: GetQuestionsQueryParams,
  ): Promise<PaginatedViewDto<QuestionViewDto[]>> {
    
    const sortBy = query.sortBy ?? 'createdAt';
    const sortDirection = query.sortDirection?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const questionsSelectQueryBuilder = this.question
      .createQueryBuilder('q')
      .select([
        'q.id AS id',
        'q.body AS body',
        'q."correctAnswers" AS "correctAnswers"',
        'q.published AS published',
        'q."createdAt" AS "createdAt"',
        'q."updatedAt" AS "updatedAt"'
      ])
      .where('q."deletedAt" IS NULL')
      .orderBy( `q."${sortBy}"`, sortDirection )
      .limit( query.pageSize )
      .offset( query.calculateSkip() )
      
    if (query.bodySearchTerm) {
      questionsSelectQueryBuilder
      .andWhere('q.body ILIKE :body ', { body: `%${query.bodySearchTerm}%` })
    }

    if (query.publishedStatus === 'published') {
      questionsSelectQueryBuilder
      .andWhere('q.published IS TRUE')
    }

    if (query.publishedStatus === 'notPublished') {
      questionsSelectQueryBuilder
      .andWhere('q.published IS FALSE')
    }

    const [ raw, totalCount ] = await Promise.all([
      questionsSelectQueryBuilder.getRawMany(),
      questionsSelectQueryBuilder.getCount()
    ]);

    const items = raw.map(QuestionViewDto.mapToView);

    return PaginatedViewDto.mapToView({
      items,
      totalCount: totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }
}
