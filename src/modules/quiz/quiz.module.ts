import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from "../user-accounts/domain/entities/user.entity";
import { UserAccountsModule } from "../user-accounts/user-accounts.module";
import { QuestionsRepository } from './questions/infrastructure/questions.repository';
import { QuestionsQueryRepository } from './questions/infrastructure/query/questions.query-repository';
import { QuestionsSuperAdminController } from './questions/api/questions-super-admin.controller';
import { GetQuestionsQueryHandler } from './questions/application/queries/get-questions.query';
import { CreateQuestionUseCase } from './questions/application/usecases/create-question.usecase';
import { DeleteQuestionUseCase } from './questions/application/usecases/delete-question.usecase';
import { UpdateQuestionUseCase } from './questions/application/usecases/update-question.usecase';
import { UpdateQuestionStatusUseCase } from './questions/application/usecases/update-question-status.usecase';
import { Question } from './questions/domain/entities/question.entity';
import { Player } from './games/domain/entities/player.entity';
import { Game } from './games/domain/entities/game.entity';
import { Answer } from './games/domain/entities/answer.entity';
import { GameQuestion } from './games/domain/entities/game-question.entity';
import { GameController } from './games/api/game.controller';
import { GetMyCurrentGameQueryHandler } from './games/application/queries/get-my-current-game.query';
import { GetGameByIdQueryHandler } from './games/application/queries/get-game-by-id.query';
import { GamesRepository } from './games/infrastructure/games.repository';
import { CreateConnectionUseCase } from './games/application/usecases/create-connection.usecase';
import { CreateAnswerUseCase } from './games/application/usecases/create-answer.usecase';
import { PlayerQueryRepository } from './games/infrastructure/query/players.query-reposiory';
import { AnswersQueryRepository } from './games/infrastructure/query/answers.query-repository';
import { AnswersRepository } from './games/infrastructure/answers.repository';
import { PlayersRepository } from './games/infrastructure/players.repository';
import { GameQuestionsRepository } from './games/infrastructure/game-questions.repository';
import { GamesQueryRepository } from './games/infrastructure/query/games.query-repository';
import { GetMyGamesQueryHandler } from './games/application/queries/get-my-games.query';
import { GetMyStatisticQueryHandler } from './games/application/queries/get-my-statistic.query';
import { FinishGameService } from './games/application/services/finish-game.service';
import { GameQuestionService } from './games/application/services/game-question.service';
import { PlayerValidationService } from './games/application/services/player-validation.service';
import { GameConnectionService } from './games/application/services/game-connection.service';
import { Statistic } from './games/domain/entities/statistic.entity';
import { StatisticQueryRepository } from './games/infrastructure/query/statistics.query-reposiory';
import { StatisticsRepository } from './games/infrastructure/statistics.reposiory';
import { GetTopGamesQueryHandler } from './games/application/queries/get-top-games.query';
import { TasksService } from './games/tasks/tasks.service';

const commandHandlers = [
  CreateQuestionUseCase,
  DeleteQuestionUseCase,
  UpdateQuestionUseCase,
  UpdateQuestionStatusUseCase,
  CreateConnectionUseCase,
  CreateAnswerUseCase,
];

const queryHandlers = [
  GetQuestionsQueryHandler,
  GetMyCurrentGameQueryHandler,
  GetGameByIdQueryHandler,
  GetMyGamesQueryHandler,
  GetMyStatisticQueryHandler,
  GetTopGamesQueryHandler,
];

@Module({
  imports: [
    TypeOrmModule.forFeature([ Question, Player, Game, Answer, GameQuestion, User, Statistic ]),
    CqrsModule,
    UserAccountsModule,
  ],
  controllers: [
    QuestionsSuperAdminController, 
    GameController,
  ],
  providers: [
    ...commandHandlers,
    ...queryHandlers,
    QuestionsRepository,
    QuestionsQueryRepository,
    GamesQueryRepository,
    GamesRepository,
    GameQuestionsRepository,
    PlayersRepository,
    AnswersRepository,
    PlayerQueryRepository,
    AnswersQueryRepository,
    GameConnectionService,
    PlayerValidationService,
    GameQuestionService,
    FinishGameService,
    StatisticsRepository,
    StatisticQueryRepository,
    TasksService,
  ],
})
export class QuizModule {}
