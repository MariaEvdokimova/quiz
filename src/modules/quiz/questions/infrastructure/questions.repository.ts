import { Injectable } from "@nestjs/common";
import { DomainException } from "@src/core/exceptions/domain-exceptions";
import { DomainExceptionCode } from "@src/core/exceptions/domain-exception-codes";
import { InjectRepository } from "@nestjs/typeorm";
import { EntityManager, Repository } from "typeorm";
import { Question } from "../domain/entities/question.entity";

@Injectable()
export class QuestionsRepository {
  constructor(
    @InjectRepository( Question )
    private question: Repository<Question>,
  ) {}

  private manager: EntityManager | null = null;

  setManager(manager: EntityManager | null) {
    this.manager = manager;
  }

  private get repo() {
    return this.manager ? this.manager.getRepository(Question) : this.question;
  }

  async save(dto: Question): Promise<Question> {
    return await this.repo.save( dto );
  }

  async softDelete(id: number): Promise<void> {
    await this.repo.softDelete( id );
    return ;
  }

  async findOrNotFoundFail(id: number): Promise<Question> {
    const result = await this.repo.findOneBy({ id });

    if (!result) {
      throw new DomainException({
        code: DomainExceptionCode.NotFound,
        message: 'not found',
      }); 
    }

    return result;
  }

  async getRundomFiveQuestions(): Promise<number[]> {
    const rows = await this.repo
      .createQueryBuilder('q')
      .select('q.id', 'id')
      .where('q.published IS TRUE')
      .orderBy('RANDOM()')
      .limit(5)
      .getRawMany<{ id: number }>();

    return rows.map(row => row.id);
  }

async checkAnswer({ id, answer }: { id: number,  answer: string }): Promise<boolean> {
    return this.repo
    .createQueryBuilder('q')
    .where('q.id = :id', { id })
    .andWhere(':answer = ANY(q."correctAnswers")', { answer })
    .getExists(); 
  }
}
