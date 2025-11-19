import { Answer, AnswerStatus } from "../../domain/entities/answer.entity";

export class AnswerViewDto {
  questionId:	string;
  answerStatus:	AnswerStatus;
  addedAt: Date;

  static mapToView( dto: Answer ): AnswerViewDto {
    const answer = new AnswerViewDto();

    answer.questionId = dto.questionId!.toString();
    answer.answerStatus = dto.status;
    answer.addedAt = new Date(dto.createdAt);
    
    return answer;
  }
}