import { HttpStatus, INestApplication } from "@nestjs/common";
import { CreateQuestionInputDto } from "@src/modules/quiz/questions/api/input-dto/question.input-dto";
import { QuestionViewDto } from "@src/modules/quiz/questions/api/view-dto/questions.view-dto";
import request from 'supertest';

export class QuestionsTestManager {
  constructor(private app: INestApplication) {}

  async createQuestion(
    createModel?: CreateQuestionInputDto,
    statusCode: number = HttpStatus.CREATED,
  ): Promise<QuestionViewDto> {

    const defaultData = {
      body: 'Сколько различных значений может принимать тип данных boolean в JavaScript?',
      correctAnswers: ["2", "два", "two", "true и false", "true,false"]
    }

    const testData = { ...defaultData, ...createModel };

    const response = await request(this.app.getHttpServer())
      .post(`/sa/quiz/questions`)
      .send(testData)
      .auth('admin', 'qwerty')
      .expect(statusCode);
    return response.body;
  }

  async createSeveralQuestions(count: number): Promise<QuestionViewDto[]> {
    const questions = [] as QuestionViewDto[];

    for (let i = 0; i < count; ++i) {
      const response = await this.createQuestion({
        body: `test body question ` + i,
        correctAnswers: ['1', 'one', 'один']
      });
      questions.push(response);
    }

    return questions;
  }

  async createSeveralQuestionsAndPublished(count: number): Promise<QuestionViewDto[]> {
    const questions = await this.createSeveralQuestions(count);

    await Promise.all(
      questions.map(question =>
        request(this.app.getHttpServer())
          .put(`/sa/quiz/questions/${question.id}/publish`)
          .send({ published: true })
          .auth('admin', 'qwerty')
          .expect(HttpStatus.NO_CONTENT)
      )
    );

    return questions;
  }
}
