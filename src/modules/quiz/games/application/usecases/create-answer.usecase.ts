import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { GamesRepository } from "../../infrastructure/games.repository";
import { CreateAnswerInputDto } from "../../api/input-dto/answer.input-dto";
import { PlayersRepository } from "../../infrastructure/players.repository";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";
import { AnswersRepository } from "../../infrastructure/answers.repository";
import { GameQuestionsRepository } from "../../infrastructure/game-questions.repository";
import { QuestionsRepository } from "@src/modules/quiz/questions/infrastructure/questions.repository";
import { Answer, AnswerStatus } from "../../domain/entities/answer.entity";
import { UseTransaction } from "@src/core/decorators/db/use-transaction.decorator";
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
    private readonly dataSource: DataSource,
    private readonly gamesRepository: GamesRepository,
    private readonly playersRepository: PlayersRepository,
    private readonly answersRepository: AnswersRepository,    
    private readonly gameQuestionsRepository: GameQuestionsRepository,
    private readonly questionsRepository: QuestionsRepository,
  ) {}

  @UseTransaction()
  async execute({ dto, userId }: CreateAnswerCommand): Promise<number> {
    const player = await this.playersRepository.findPlayerInActiveGame( userId );
    if ( !player ) throw new DomainException({ code: DomainExceptionCode.Forbidden, message: 'Forbidden' });

    const answersCount = await this.answersRepository.countAnswersByPlayerId( player.id );
    if ( answersCount > 4 ) throw new DomainException({ code: DomainExceptionCode.Forbidden, message: 'Forbidden' });
    
    const questionId = await this.gameQuestionsRepository.getQuestionId({ gameId: player.gameId, answersCount });
    if ( !questionId ) throw new DomainException({ code: DomainExceptionCode.InternalServerError, message: 'No question' });
    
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

      if ( allFinished ) {
        const bonusPlayer = answersInfoAllPlayers.find( v => v.cntCorrectAnswers > 0 );
        if (bonusPlayer) await this.playersRepository.addScore( bonusPlayer.playerId );
        await this.gamesRepository.changeStatusOnFinished( player.gameId );
      }
    }

    return answerCreated.id;
  }
}
