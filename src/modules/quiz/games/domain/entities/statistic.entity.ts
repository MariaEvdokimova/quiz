import { User } from "../../../../user-accounts/domain/entities/user.entity";
import { BaseEntity } from "../../../../../core/db/entities/base.entity";
import { Column, Entity, JoinColumn, OneToOne } from "typeorm";
import { StatisticDomainDto } from "../dto/statistic.domain.dto";

@Entity({ name: 'statistics'} )
export class Statistic extends BaseEntity {
  @Column({ type: 'integer', default: 0 })
  sumScore: number;

  @Column({ type: 'float', default: 0 })
  avgScores: number;

  @Column({ type: 'integer', default: 0 })
  gamesCount: number;

  @Column({ type: 'integer', default: 0 })
  winsCount: number;

  @Column({ type: 'integer', default: 0 })
  lossesCount: number;

  @Column({ type: 'integer', default: 0 })
  drawsCount: number;

  @OneToOne( () => User, user => user.statistic )
  @JoinColumn()
  user: User;

  @Column()
  userId: number;

  static create( dto: StatisticDomainDto ): Statistic {
    const statistic = new this();
      statistic.userId = dto.userId;
      statistic.sumScore = dto?.sumScore ?? 0;
      statistic.avgScores = dto?.avgScores ?? 0;
      statistic.gamesCount = dto?.gamesCount ?? 0;
      statistic.winsCount = dto?.winsCount ?? 0;
      statistic.lossesCount = dto?.lossesCount ?? 0;
      statistic.drawsCount = dto?.drawsCount ?? 0;
    return statistic;
  }
}
