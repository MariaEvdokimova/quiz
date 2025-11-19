import { BaseEntity } from "../../../../../core/db/entities/base.entity";
import { Column, Entity, OneToMany, OneToOne } from "typeorm";
import { CreateQuestionInputDto } from "../../api/input-dto/question.input-dto";
import { Answer } from "../../../../quiz/games/domain/entities/answer.entity";
import { GameQuestion } from "../../../../quiz/games/domain/entities/game-question.entity";

export const bodyConstraints = {
  minLength: 10,
  maxLength: 500,
};

@Entity({ name: 'questions'} )
export class Question extends BaseEntity {
  @Column( { type: 'varchar', length: bodyConstraints.maxLength, collation: 'C', nullable: false })
  public body: string;
  
  @Column({ type: 'varchar', array: true, collation: 'C', nullable: false })
  public correctAnswers: string[];

  @Column({ type: 'boolean', default: false })
  public published: boolean;

  @OneToMany( () => GameQuestion, gameQuestion => gameQuestion.game )
  gameQuestions: GameQuestion[];

  @OneToMany( () => Answer, answer => answer.question )
  answers: Answer[];

  static create( dto: CreateQuestionInputDto ): Question {
    const question = new this();
      question.body = dto.body;
      question.correctAnswers = dto.correctAnswers;
    return question;
  }
}
