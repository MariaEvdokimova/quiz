import { BaseEntity } from "../../../../../core/db/entities/base.entity";
import { Column, Entity, OneToMany } from "typeorm";
import { Player } from "./player.entity";
import { GameQuestion } from "./game-question.entity";

export enum GameStatus {
  PendingSecondPlayer = 'PendingSecondPlayer', 
  Active = 'Active', 
  Finished = 'Finished',
 };

@Entity({ name: 'games'} )
export class Game extends BaseEntity {
  @Column( { type: 'enum', enum: GameStatus, default: GameStatus.PendingSecondPlayer })
  public status: GameStatus;

  @Column({ type: 'timestamptz', nullable: true })
  public startGameDate: Date | null; 

  @Column({ type: 'timestamptz', nullable: true })
  public finishGameDate: Date | null; 
  
  @OneToMany( () => Player, player => player.game )
  players: Player[];

  @OneToMany( () => GameQuestion, gameQuestion => gameQuestion.game )
  gameQuestions: GameQuestion[];
  
  static create(): Game {
    return new this();
  }
}
