import request from 'supertest';
import { HttpStatus, INestApplication } from "@nestjs/common";
import { UsersTestManager } from "./helpers/users-test-manager";
import { initSettings } from "./helpers/init-settings";
import { deleteAllData } from "./helpers/delete-all-data";
import { QuestionsTestManager } from "./helpers/questions-test-manager";
import { PaginatedViewDto } from "@src/core/dto/base.paginated.view-dto";
import { QuestionViewDto } from "@src/modules/quiz/questions/api/view-dto/questions.view-dto";

describe('questions', () => {
  let app: INestApplication;
  let userTestManger: UsersTestManager;
  let questionsTestManager: QuestionsTestManager;

  beforeAll(async () => {
    const result = await initSettings((moduleBuilder) =>{
      return moduleBuilder
    });
    app = result.app;
    userTestManger = result.userTestManger;
    questionsTestManager = result.questionsTestManager;
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await deleteAllData(app);
  });
  
  afterEach(async () => {
    await new Promise(resolve => setTimeout(resolve, 100));
  });

  it('should create question POST /sa/quiz/questions', async () => {
    const data = {
      body: 'Сколько различных значений может принимать тип данных boolean в JavaScript?',
      correctAnswers: ["2", "два", "two", "true и false", "true,false"]
    }

    const response = await questionsTestManager.createQuestion( data );

    expect(response).toEqual({
      id: expect.any(String),
      body: data.body,
      correctAnswers: expect.any(Array),
      published: false,
      createdAt: expect.any(String),
      updatedAt: null
    });    

    expect(response.correctAnswers).toEqual(
      expect.arrayContaining([expect.any(String)]),
    );

    expect(response.correctAnswers).toHaveLength( data.correctAnswers.length );
  });

  it('should;t create question return 400  incorrect values POST /sa/quiz/questions', async () => {
    const data = {
      body: 'Сколько различных значений может принимать тип данных boolean в JavaScript?',
      correctAnswers: "2"
    }

    await request(app.getHttpServer())
      .post(`/sa/quiz/questions`)
      .send(data)
      .auth('admin', 'qwerty')
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('should;t create question return 401 Unauthorized POST /sa/quiz/questions', async () => {
      await request(app.getHttpServer())
      .post(`/sa/quiz/questions`)
      .send({})
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should update question PUT /sa/quiz/questions/{id}', async () => {
    const question = await questionsTestManager.createQuestion();   
    const newData = {
      body: 'console.log(1 + \"2\" + 3) ?',
      correctAnswers: [ "123", "строка 123", "выведет 123" ]
    }
    await request(app.getHttpServer())
      .put(`/sa/quiz/questions/${ question.id }`)
      .send(newData)
      .auth('admin', 'qwerty')
      .expect(HttpStatus.NO_CONTENT);

    const { body: responseBody }  = (await request(app.getHttpServer())
      .get(`/sa/quiz/questions`) 
      .auth('admin', 'qwerty')
      .expect(HttpStatus.OK)) as { body: PaginatedViewDto<QuestionViewDto> };

    expect(responseBody.items[0].body).toBe( newData.body );
    expect(responseBody.items[0].correctAnswers).toHaveLength( newData.correctAnswers.length );
  });
  
  it('should not update question return 400 Bad Request PUT /sa/quiz/questions/{id}', async () => {
    const question = await questionsTestManager.createQuestion(); 
    await request(app.getHttpServer())
    .put(`/sa/quiz/questions/${ question.id }`)
    .send({})
    .auth('admin', 'qwerty')
    .expect(HttpStatus.BAD_REQUEST);
  });

  it('should not update question return 401 Unauthorized PUT /sa/quiz/questions/{id}', async () => {
    const question = await questionsTestManager.createQuestion(); 
    await request(app.getHttpServer())
    .put(`/sa/quiz/questions/${ question.id }`)
    .send({})
    .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should not update question return 404 Not Found PUT /sa/quiz/questions/{id}', async () => {
    await request(app.getHttpServer())
    .put(`/sa/quiz/questions/999`)
    .send({
      body: 'console.log(1 + \"2\" + 3) ?',
      correctAnswers: [ "123", "строка 123", "выведет 123" ]
    })
    .auth('admin', 'qwerty')
    .expect(HttpStatus.NOT_FOUND);
  });
  
  it('should Publish/unpublish question PUT /sa/quiz/questions/{id}/publish', async () => {
    const question = await questionsTestManager.createQuestion();   

    await request(app.getHttpServer())
      .put(`/sa/quiz/questions/${ question.id }/publish`)
      .send({ "published": true })
      .auth('admin', 'qwerty')
      .expect(HttpStatus.NO_CONTENT);

    const { body: responseBodyTrue }  = (await request(app.getHttpServer())
      .get(`/sa/quiz/questions`) 
      .auth('admin', 'qwerty')
      .expect(HttpStatus.OK)) as { body: PaginatedViewDto<QuestionViewDto> };

    expect(responseBodyTrue.items[0].published).toBe( true );
    
    await request(app.getHttpServer())
      .put(`/sa/quiz/questions/${ question.id }/publish`)
      .send({ "published": false })
      .auth('admin', 'qwerty')
      .expect(HttpStatus.NO_CONTENT);

    const { body: responseBodyFalse }  = (await request(app.getHttpServer())
      .get(`/sa/quiz/questions`) 
      .auth('admin', 'qwerty')
      .expect(HttpStatus.OK)) as { body: PaginatedViewDto<QuestionViewDto> };

    expect(responseBodyFalse.items[0].published).toBe( false );
  });

  it('should not publish question return 400 Bad Request PUT /sa/quiz/questions/{id}/publish', async () => {
    const question = await questionsTestManager.createQuestion(); 
    await request(app.getHttpServer())
    .put(`/sa/quiz/questions/${ question.id }/publish`)
    .send({})
    .auth('admin', 'qwerty')
    .expect(HttpStatus.BAD_REQUEST);
  });

  it('should not publish question return 401 Unauthorized PUT /sa/quiz/questions/{id}/publish', async () => {
    const question = await questionsTestManager.createQuestion(); 
    await request(app.getHttpServer())
    .put(`/sa/quiz/questions/${ question.id }/publish`)
    .send({})
    .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should not publish question return 404 Not Found PUT /sa/quiz/questions/{id}/publish', async () => {
    await request(app.getHttpServer())
    .put(`/sa/quiz/questions/999/publish`)
    .send({ "published": true })
    .auth('admin', 'qwerty')
    .expect(HttpStatus.NOT_FOUND);
  });

  it('should return all questions with paging GET /sa/quiz/questions', async () => {
    await questionsTestManager.createSeveralQuestions( 12 );
    const { body: responseBody } = (await request(app.getHttpServer())
      .get(`/sa/quiz/questions`) 
      .auth('admin', 'qwerty')
      .expect(HttpStatus.OK)) as { body: PaginatedViewDto<QuestionViewDto> };

    expect(responseBody.totalCount).toBe(12);
    expect(responseBody.items).toHaveLength(10);
    expect(responseBody.pagesCount).toBe(2);    
  });

  it('should not get questions return 401 Unauthorized GET /sa/quiz/questions', async () => {
    await request(app.getHttpServer())
    .get(`/sa/quiz/questions`) 
    .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should delete question DELETE /sa/quiz/questions/{id}', async () => {
    const question = await questionsTestManager.createQuestion(); 
    await request(app.getHttpServer())
    .delete(`/sa/quiz/questions/${ question.id }`)
    .auth('admin', 'qwerty')
    .expect(HttpStatus.NO_CONTENT);

    const { body: responseBody } = (await request(app.getHttpServer())
      .get(`/sa/quiz/questions`) 
      .auth('admin', 'qwerty')
      .expect(HttpStatus.OK)) as { body: PaginatedViewDto<QuestionViewDto> };
    
    expect(responseBody.totalCount).toBe(0);
  });

  it('should not delete question return 401 Unauthorized DELETE /sa/quiz/questions/{id}', async () => {
    const question = await questionsTestManager.createQuestion(); 
    await request(app.getHttpServer())
    .delete(`/sa/quiz/questions/${ question.id }`)
    .expect(HttpStatus.UNAUTHORIZED);
  });

  it('should not delete question return 404 Not Found DELETE /sa/quiz/questions/{id}', async () => {
    await request(app.getHttpServer())
    .delete(`/sa/quiz/questions/999`)
    .auth('admin', 'qwerty')
    .expect(HttpStatus.NOT_FOUND);
  });

});