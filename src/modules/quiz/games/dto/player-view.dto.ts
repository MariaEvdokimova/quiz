import { AnswerStatus } from "../domain/entities/answer.entity";

export type AnswerInfo = {
  questionId: string;
  answerStatus: AnswerStatus;
  addedAt: Date;
};

export class PlayerViewDto {
  id: number;
  login: string;
  score: number;
  answers: AnswerInfo[]
}
