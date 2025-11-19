import { User } from "../../../../user-accounts/domain/entities/user.entity";
import { BaseEntity } from "../../../../../core/db/entities/base.entity";
import { Column, Entity, ManyToOne, OneToMany } from "typeorm";
import { Answer } from "./answer.entity";
import { Game } from "./game.entity";
import { CreatePlayerDomainDto } from "../dto/create-player.domain.dto";

@Entity({ name: 'players'} )
export class Player extends BaseEntity {
  @Column({ type: 'integer', default: 0 })
  public score: number;
  
  @ManyToOne( () => User, user => user.player )
  user: User;

  @Column()
  userId: number;

  @ManyToOne( () => Game, game => game.players )
  game: Game;

  @Column()
  gameId: number;

  @OneToMany( () => Answer, answer => answer.player )
  answers: Answer[];

  static create( dto: CreatePlayerDomainDto ): Player {
    const player = new this();
      player.userId = dto.userId;
      player.gameId = dto.gameId;
    return player;
  }
}
