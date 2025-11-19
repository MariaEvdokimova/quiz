import { BaseEntity } from "../../../../../core/db/entities/base.entity";
import { Column, Entity, JoinColumn, ManyToOne, OneToOne } from "typeorm";
import { Player } from "./player.entity";
import { Question } from "../../../../quiz/questions/domain/entities/question.entity";
import { CreateAnswerDomainDto } from "../dto/create-answer.domain.dto";

export enum AnswerStatus {
  Correct = 'Correct', 
  Incorrect = 'Incorrect'
 };

@Entity({ name: 'answers'} )
export class Answer extends BaseEntity {
  @Column({ type: 'enum', enum: AnswerStatus })
  public status: AnswerStatus;
  
  @ManyToOne( () => Player, player => player.answers )
  player: Player;

  @Column()
  playerId: number;

  @ManyToOne( () => Question, question => question.answers )
  question: Question;

  @Column()
  questionId: number;
  
  static create( dto: CreateAnswerDomainDto ): Answer {
    const answer = new this();
      answer.status = dto.status;
      answer.playerId = dto.playerId;
      answer.questionId = dto.questionId;
    return answer;
  }
}
