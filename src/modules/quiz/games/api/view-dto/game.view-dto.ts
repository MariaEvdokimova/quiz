import { Game, GameStatus } from "../../domain/entities/game.entity";
import { AnswerInfo, PlayerViewDto } from "../../dto/player-view.dto";
import { QuestionsViewDto } from "../../dto/question-view.dto";

export type PlayerInfo = {
  id: string;
  login: string;
};

export type PlayerProgress = {
  answers: AnswerInfo[];
  player: PlayerInfo;
  score: number;
};

export type QuestionInfo = {
  id: string;
  body: string;
};

export class GameViewDto {
  id: string;
  firstPlayerProgress: PlayerProgress;
  secondPlayerProgress: PlayerProgress | null;
  questions: QuestionInfo[] | null;
  status: GameStatus;
  pairCreatedDate: Date;
  startGameDate: Date | null;
  finishGameDate: Date | null;

  static mapToView(
    { 
      gameDto, questionsDto, playersDto 
    }: {gameDto: Game, questionsDto: QuestionsViewDto[], playersDto: PlayerViewDto[]}
  ): GameViewDto {
    const game = new GameViewDto();

    game.id = gameDto.id?.toString();
    game.firstPlayerProgress = this.mapToViewPlayer( playersDto[0] );
    game.secondPlayerProgress = playersDto[1] ? this.mapToViewPlayer( playersDto[1] ) : null;
    game.questions = this.mapToViewQuestions( questionsDto );
    game.status = gameDto.status;
    game.pairCreatedDate = gameDto?.createdAt;
    game.startGameDate = gameDto?.startGameDate ? gameDto.startGameDate : null;
    game.finishGameDate = gameDto?.status === GameStatus.Finished ? gameDto.updatedAt : null;

    return game;
  }

  static mapToViewQuestions( questionsDto: QuestionsViewDto[] ): QuestionInfo[] | null {
    return questionsDto && questionsDto.length > 0
      ? questionsDto.map( question => ({
          id: question?.id?.toString(),
          body: question.body,
        }))
      : null;
  }

   static mapToViewPlayer( playersDto: PlayerViewDto ): PlayerProgress {
    return {
      answers: playersDto?.answers
        ? playersDto.answers.map( answer => ({
            questionId: answer?.questionId?.toString(),
            answerStatus: answer.answerStatus,
            addedAt: new Date(answer.addedAt),
          }))
        : [],
      player: {
        id: playersDto?.id?.toString(),
        login: playersDto.login,
      },
      score: playersDto.score,
    }
  }
}
