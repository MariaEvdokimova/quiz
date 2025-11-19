import { Body, Controller, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, UseGuards } from "@nestjs/common";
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

@SkipThrottle()
@ApiBearerAuth('JwtAuth')
@UseGuards(JwtAuthGuard)
@Controller('pair-game-quiz/pairs')
export class GameController {
  constructor(
    private playerQueryRepository: PlayerQueryRepository,
    private answersQueryRepository: AnswersQueryRepository,
    private gamesQueryRepository: GamesQueryRepository,
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}
 
  @Get('my-current')
  async getMyCurrent( 
    @ExtractUserFromRequest() user: UserContextDto 
  ): Promise<GameViewDto> {
    return this.queryBus.execute(new GetMyCurrentGameQuery( Number(user.id) ));
  }

  @ApiParam({ name: 'id' }) 
  @Get(':id')
  async getGameById( 
    @Param('id', ParseIntPipe) id: number,
    @ExtractUserFromRequest() user: UserContextDto
  ): Promise<GameViewDto> {
    const game = await this.gamesQueryRepository.getByIdOrNotFoundFail( id );
    await this.playerQueryRepository.getPlayerInGameOrForbiddenFail({ userId: Number(user.id), gameId: id })
    return this.queryBus.execute(new GetGameByIdQuery( game ));
  }

  @Post('connection')
  @HttpCode(HttpStatus.OK)
  async createConnection( 
    @ExtractUserFromRequest() user: UserContextDto 
  ): Promise<GameViewDto>  {
    const game = await this.commandBus.execute( new CreateConnectionCommand( Number(user.id) ));
    return this.queryBus.execute(new GetGameByIdQuery( game ));
  }

  @Post('my-current/answers')
  @HttpCode(HttpStatus.OK)
  async createAnswer (
    @Body() body: CreateAnswerInputDto,
    @ExtractUserFromRequest() user: UserContextDto
  ): Promise<AnswerViewDto> {
    const answerId = await this.commandBus.execute( new CreateAnswerCommand( body, Number(user.id)));
    return this.answersQueryRepository.getByIdOrNotFoundFail( answerId );
  }
}