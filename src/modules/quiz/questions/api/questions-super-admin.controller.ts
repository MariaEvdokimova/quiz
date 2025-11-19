import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Put, Query, UseGuards } from "@nestjs/common";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { ApiBasicAuth, ApiParam } from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import { BasicAuthGuard } from "@src/modules/user-accounts/guards/basic/basic-auth.guard";
import { GetQuestionsQueryParams } from "./input-dto/get-questions-query-params.input-dto";
import { PaginatedViewDto } from "@src/core/dto/base.paginated.view-dto";
import { QuestionViewDto } from "./view-dto/questions.view-dto";
import { GetQuestionsQuery } from "../application/queries/get-questions.query";
import { CreateQuestionInputDto } from "./input-dto/question.input-dto";
import { QuestionsQueryRepository } from "../infrastructure/query/questions.query-repository";
import { CreateQuestionCommand } from "../application/usecases/create-question.usecase";
import { DeleteQuestionCommand } from "../application/usecases/delete-question.usecase";
import { UpdateQuestionStatusDto } from "../dto/update-question-status.dto";
import { UpdateQuestionStatusCommand } from "../application/usecases/update-question-status.usecase";
import { UpdateQuestionInputDto } from "../dto/update-question.dto";
import { UpdateQuestionCommand } from "../application/usecases/update-question.usecase";

@SkipThrottle()
@ApiBasicAuth('basicAuth')
@UseGuards(BasicAuthGuard)
@Controller('sa/quiz/questions')
export class QuestionsSuperAdminController {
  constructor(
    private questionsQueryRepository: QuestionsQueryRepository,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}
 
  @Get()
  async getAll(
    @Query() query: GetQuestionsQueryParams
  ): Promise<PaginatedViewDto<QuestionViewDto[]>> {
    return this.queryBus.execute(new GetQuestionsQuery( query ));
  }

  @Post()
  async createQuestion(
    @Body() body: CreateQuestionInputDto
  ): Promise<QuestionViewDto>  {
    const questionId = await this.commandBus.execute( new CreateQuestionCommand( body ));
    return this.questionsQueryRepository.getToViewByIdOrNotFoundFail(questionId);
  }

  @ApiParam({ name: 'id' }) 
  @Put(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async updateQuestion(
    @Param('id', ParseIntPipe) id: number, 
    @Body() body: UpdateQuestionInputDto
  ) {
    return this.commandBus.execute( new UpdateQuestionCommand( id, body ));
  }

  @ApiParam({ name: 'id' }) 
  @Put(':id/publish')
  @HttpCode(HttpStatus.NO_CONTENT)
  async updateQuestionStatus(
    @Param('id', ParseIntPipe) id: number, 
    @Body() body: UpdateQuestionStatusDto
  ): Promise<void> {
    return this.commandBus.execute( new UpdateQuestionStatusCommand( id, body ));
  }

  @ApiParam({ name: 'id' })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteQuestion(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.commandBus.execute( new DeleteQuestionCommand( id ));
  }
}