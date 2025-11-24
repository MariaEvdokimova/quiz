import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { CreateAnswerInputDto } from "../../api/input-dto/answer.input-dto";
import { PlayersRepository } from "../../infrastructure/players.repository";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";
import { AnswersRepository } from "../../infrastructure/answers.repository";
import { QuestionsRepository } from "@src/modules/quiz/questions/infrastructure/questions.repository";
import { Answer, AnswerStatus } from "../../domain/entities/answer.entity";
import { UseTransaction } from "@src/core/decorators/db/use-transaction.decorator";
import { FinishGameService } from "../services/finish-game.service";
import { GameQuestionService } from "../services/game-question.service";
import { PlayerValidationService } from "../services/player-validation.service";
import { DataSource } from "typeorm";

export class CreateAnswerCommand {
  constructor(
    public dto: CreateAnswerInputDto, 
    public userId: number
  ) {}
}

@CommandHandler(CreateAnswerCommand)
export class CreateAnswerUseCase
  implements ICommandHandler<CreateAnswerCommand, number>
{
  constructor(
    private readonly dataSource: DataSource, //т.к. в @UseTransaction() нужен DataSource
    private readonly playersRepository: PlayersRepository,
    private readonly answersRepository: AnswersRepository,    
    private readonly questionsRepository: QuestionsRepository,
    private playerValidationService: PlayerValidationService,
    private finishGameService:FinishGameService,
    private gameQuestionService: GameQuestionService,
  ) {}

  @UseTransaction()
  async execute({ dto, userId }: CreateAnswerCommand): Promise<number> {
    const { player, answersCount } = await this.playerValidationService.validateAnswerAttempt( userId );
    const questionId = await this.gameQuestionService.getNextQuestionOrFail({ gameId: player.gameId, skip: answersCount })    
    const isCorrect = await this.questionsRepository.checkAnswer({ id: questionId, answer: dto.answer });

    const answer = Answer.create({ 
      status: isCorrect ? AnswerStatus.Correct : AnswerStatus.Incorrect, 
      playerId: player.id, 
      questionId 
    });
    const answerCreated = await this.answersRepository.save( answer );

    if ( isCorrect ) await this.playersRepository.addScore( player.id );
 
    if ( (answersCount + 1) === 5 ) {
      const answersInfoAllPlayers = await this.answersRepository.getAnswersInfoAllPlayers( player.gameId );
      const allFinished = ( answersInfoAllPlayers.length >= 2 ) && answersInfoAllPlayers.every( p => p.cntAnswers === 5);

      if ( allFinished ) await this.finishGameService.finishGame({ playersInfo: answersInfoAllPlayers, gameId: player.gameId });
    }

    return answerCreated.id;
  }
}
