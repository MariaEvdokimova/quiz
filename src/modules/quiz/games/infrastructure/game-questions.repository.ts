import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, In, Repository } from "typeorm";
import { GameQuestion } from "../domain/entities/game-question.entity";
import { QuestionsViewDto } from "../dto/question-view.dto";

@Injectable()
export class GameQuestionsRepository {
  constructor(
    @InjectRepository( GameQuestion )
    private gameQuestion: Repository<GameQuestion>
  ) {}
 
  private manager: EntityManager | null = null;

  setManager(manager: EntityManager | null) {
    this.manager = manager;
  }

  private get repo() {
    return this.manager ? this.manager.getRepository(GameQuestion) : this.gameQuestion;
  }

  async saveMany( gameQuestions: GameQuestion[] ): Promise< GameQuestion[] > {
    return await this.repo.save( gameQuestions );
  }

   async getQuestionsViewDtoByGameId( gameId: number ): Promise< QuestionsViewDto[] > {
    return this.repo
      .createQueryBuilder('gq')
      .innerJoin('gq.question', 'q')
      .select(['gq.questionId AS id', 'q.body AS body'])
      .where('gq.gameId = :gameId', { gameId })
      .orderBy('gq.id', 'ASC')
      .getRawMany< QuestionsViewDto >()
   }
  
  async getQuestionId( { gameId, skip }: { gameId: number, skip: number }): Promise<number | undefined> {
    const result = await this.repo
      .createQueryBuilder('gq')
      .select('gq.questionId', 'questionId')
      .where('gq.gameId = :gameId', { gameId })
      .orderBy('gq.id', 'ASC')
      .offset(skip)
      .limit(1)
      .getRawOne<{ questionId: number }>();
    
    return result?.questionId;
  }

  async getAllForExistingGames( gameIds: number[] ): Promise<{ gameId: number, questions: QuestionsViewDto[] }[] > {
    return this.repo
      .createQueryBuilder('gq')
      .innerJoin('gq.question', 'q')
      .select([
        'gq."gameId" AS "gameId"',
        `COALESCE( 
          JSONB_AGG(
            JSON_BUILD_OBJECT(
              'id', gq."questionId", 
              'body', q."body"
            )
            ORDER BY gq.id ASC
          ), '[]'
        ) AS questions`
      ])
      .where('gq."gameId" in (:...gameIds)', { gameIds })
      .groupBy('gq."gameId"')
      .getRawMany()
  }
}