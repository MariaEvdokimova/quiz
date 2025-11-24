import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Query, UseGuards } from "@nestjs/common";
import { CommandBus, QueryBus } from "@nestjs/cqrs";
import { ApiBearerAuth, ApiParam } from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import { UserContextDto } from "@src/modules/user-accounts/dto/user-context.dto";
import { JwtAuthGuard } from "@src/modules/user-accounts/guards/bearer/jwt-auth.guard";
import { ExtractUserFromRequest } from "@src/modules/user-accounts/guards/decorators/param/extract-user-from-request.decorator";
import { GetMyCurrentGameQuery } from "../application/queries/get-my-current-game.query";
import { GameViewDto } from "./view-dto/game.view-dto";
import { GetGameByIdQuery } from "../application/queries/get-game-by-id.query";
import { CreateConnectionCommand } from "../application/usecases/create-connection.usecase";
import { CreateAnswerInputDto } from "./input-dto/answer.input-dto";
import { AnswerViewDto } from "./view-dto/answer.view-dto";
import { CreateAnswerCommand } from "../application/usecases/create-answer.usecase";
import { PlayerQueryRepository } from "../infrastructure/query/players.query-reposiory";
import { AnswersQueryRepository } from "../infrastructure/query/answers.query-repository";
import { GamesQueryRepository } from "../infrastructure/query/games.query-repository";
import { PaginatedViewDto } from "@src/core/dto/base.paginated.view-dto";
import { GetMyGamesQueryParams } from "./input-dto/get-my-games-query-params.input-dto";
import { StatisticViewDto } from "./view-dto/my-statistic.view-dto";
import { GetMyGamesQuery } from "../application/queries/get-my-games.query";
import { GetMyStatisticQuery } from "../application/queries/get-my-statistic.query";
import { TopGamePlayerViewDto } from "./view-dto/top-game-player.view-dto";
import { GetTopGamesQuery } from "../application/queries/get-top-games.query";
import { GetTopGamesQueryParams } from "./input-dto/get-top-games-query-params.input-dto";

@SkipThrottle()
@Controller('pair-game-quiz')
export class GameController {
  constructor(
    private playerQueryRepository: PlayerQueryRepository,
    private answersQueryRepository: AnswersQueryRepository,
    private gamesQueryRepository: GamesQueryRepository,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}
 
  @Get('users/top')
  async getTop( 
    @Query() query: GetTopGamesQueryParams
  ): Promise<PaginatedViewDto<TopGamePlayerViewDto[]>> {
    return this.queryBus.execute(new GetTopGamesQuery( query ));
  }

  @ApiBearerAuth('JwtAuth')
  @UseGuards(JwtAuthGuard)
  @Get('pairs/my')
  async getMy( 
    @Query() query: GetMyGamesQueryParams,
    @ExtractUserFromRequest() user: UserContextDto 
  ): Promise<PaginatedViewDto<GameViewDto[]>> {
    return this.queryBus.execute(new GetMyGamesQuery( query, Number(user.id) ));
  }

  @ApiBearerAuth('JwtAuth')
  @UseGuards(JwtAuthGuard)
  @Get('users/my-statistic')
  async getMyStatistic( 
    @ExtractUserFromRequest() user: UserContextDto 
  ): Promise<StatisticViewDto> {
    return this.queryBus.execute(new GetMyStatisticQuery( Number(user.id) ));
  }

  @ApiBearerAuth('JwtAuth')
  @UseGuards(JwtAuthGuard)
  @Get('pairs/my-current')
  async getMyCurrent( 
    @ExtractUserFromRequest() user: UserContextDto 
  ): Promise<GameViewDto> {
    return this.queryBus.execute(new GetMyCurrentGameQuery( Number(user.id) ));
  }

  @ApiBearerAuth('JwtAuth')
  @UseGuards(JwtAuthGuard)
  @ApiParam({ name: 'id' }) 
  @Get('pairs/:id')
  async getGameById( 
    @Param('id', ParseIntPipe) id: number,
    @ExtractUserFromRequest() user: UserContextDto
  ): Promise<GameViewDto> {
    const game = await this.gamesQueryRepository.getByIdOrNotFoundFail( id );
    await this.playerQueryRepository.getPlayerInGameOrForbiddenFail({ userId: Number(user.id), gameId: id })
    return this.queryBus.execute(new GetGameByIdQuery( game ));
  }

  @ApiBearerAuth('JwtAuth')
  @UseGuards(JwtAuthGuard)
  @Post('pairs/connection')
  @HttpCode(HttpStatus.OK)
  async createConnection( 
    @ExtractUserFromRequest() user: UserContextDto 
  ): Promise<GameViewDto>  {
    const game = await this.commandBus.execute( new CreateConnectionCommand( Number(user.id) ));
    return this.queryBus.execute(new GetGameByIdQuery( game ));
  }

  @ApiBearerAuth('JwtAuth')
  @UseGuards(JwtAuthGuard)
  @Post('pairs/my-current/answers')
  @HttpCode(HttpStatus.OK)
  async createAnswer (
    @Body() body: CreateAnswerInputDto,
    @ExtractUserFromRequest() user: UserContextDto
  ): Promise<AnswerViewDto> {
    const answerId = await this.commandBus.execute( new CreateAnswerCommand( body, Number(user.id)));
    return this.answersQueryRepository.getByIdOrNotFoundFail( answerId );
  }
}