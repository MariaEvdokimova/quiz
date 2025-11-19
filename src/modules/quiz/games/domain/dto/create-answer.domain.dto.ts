import { AnswerStatus } from "../entities/answer.entity";

export class CreateAnswerDomainDto {
  status: AnswerStatus;
  playerId:	number;
  questionId:	number;
}