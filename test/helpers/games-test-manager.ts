import { HttpStatus, INestApplication } from "@nestjs/common";
import { AnswerViewDto } from "@src/modules/quiz/games/api/view-dto/answer.view-dto";
import { GameViewDto } from "@src/modules/quiz/games/api/view-dto/game.view-dto";
import request from 'supertest';

export class GamesTestManager {
  constructor(private app: INestApplication) {}
    
  async createConnection(
    accessToken: string,
    statusCode: number = HttpStatus.OK
  ): Promise<GameViewDto> {
    const response = await request(this.app.getHttpServer())
      .post(`/pair-game-quiz/pairs/connection`)
      .send()
      .auth(accessToken, { type: 'bearer' })
      .expect(statusCode);
    return response.body;
  }

  async createAnswer(    
    accessToken: string,
    answer: string,
    statusCode: number = HttpStatus.OK
  ): Promise<AnswerViewDto> {
    const response = await request(this.app.getHttpServer())
      .post(`/pair-game-quiz/pairs/my-current/answers`)
      .send({ answer })
      .auth(accessToken, { type: 'bearer' })
      .expect(statusCode);
    return response.body;
  }

  async getGameById( accessToken: string,id: number ): Promise<GameViewDto> {
    const { body: responseBody } = await request(this.app.getHttpServer())
      .get(`/pair-game-quiz/pairs/${id}`)
      .auth(accessToken, { type: 'bearer' })
      .expect(HttpStatus.OK);

    return responseBody;
  }
}