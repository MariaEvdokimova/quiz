import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";
import { Answer, AnswerStatus } from "../domain/entities/answer.entity";
import { PlayerAnswersInfoView } from "../dto/player-answers-info.dto";

@Injectable()
export class AnswersRepository {
  constructor(
    @InjectRepository( Answer )
    private answer: Repository<Answer>
  ) {}
 
   private manager: EntityManager | null = null;
 
   setManager(manager: EntityManager) {
     this.manager = manager;
   }
 
   private get repo() {
     return this.manager ? this.manager.getRepository(Answer) : this.answer;
   }
   async save(dto: Answer): Promise<Answer> {
     return await this.repo.save( dto );
   }

  async countAnswersByPlayerId( playerId: number ): Promise<number> {
    return this.repo.count({ where: { playerId }});
  }  
  
  async getAnswersInfoAllPlayers( gameId: number ): Promise<PlayerAnswersInfoView[]> {
    const result = await this.repo
      .createQueryBuilder('a')
      .select([
        'a."playerId" AS "playerId"',
        'p."userId" AS "userId"',
        'COUNT(a."id") AS "cntAnswers"',
        `COUNT(*) FILTER (WHERE a."status" = :correct) AS "cntCorrectAnswers"`,
        'MAX(a."createdAt") AS "lastCreatedAt"',
      ])
      .innerJoin('a.player', 'p')
      .where('p."gameId" = :gameId', { gameId })
      .setParameter('correct', AnswerStatus.Correct)
      .groupBy('a."playerId", p."userId"')
      .orderBy('"lastCreatedAt"', 'ASC')
      .getRawMany();

    return result.map(v => ({
        ...v,
        userId: Number(v.userId),
        cntAnswers: Number(v.cntAnswers),
        cntCorrectAnswers: Number(v.cntCorrectAnswers),
      }));
  }
}