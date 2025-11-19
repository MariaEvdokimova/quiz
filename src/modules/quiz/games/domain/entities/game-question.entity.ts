import { BaseEntity } from "../../../../../core/db/entities/base.entity";
import { Column, Entity, ManyToOne } from "typeorm";
import { Game } from "./game.entity";
import { Question } from "../../../../quiz/questions/domain/entities/question.entity";
import { CreateGameQuestionsDomainDto } from "../dto/create-game-questions.domain.dto";

@Entity({ name: 'gameQuestions'} )
export class GameQuestion extends BaseEntity {
  @ManyToOne( () => Game, game => game.gameQuestions )
  game: Game;

  @Column()
  gameId: number;

  @ManyToOne( () => Question, question => question.gameQuestions )
  question: Question;

  @Column()
  questionId: number;
  
  static create( dto: CreateGameQuestionsDomainDto ): GameQuestion {
    const question = new this();
      question.gameId = dto.gameId;
      question.questionId = dto.questionId;
    return question;
  }
}
