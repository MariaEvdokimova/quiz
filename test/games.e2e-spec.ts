import request from 'supertest';
import { HttpStatus, INestApplication } from "@nestjs/common";
import { UsersTestManager } from "./helpers/users-test-manager";
import { initSettings } from "./helpers/init-settings";
import { deleteAllData } from "./helpers/delete-all-data";
import { QuestionsTestManager } from "./helpers/questions-test-manager";
import { GamesTestManager } from './helpers/games-test-manager';
import { GameStatus } from '../src/modules/quiz/games/domain/entities/game.entity';
import { AnswerStatus } from '@src/modules/quiz/games/domain/entities/answer.entity';
import { DataSource } from 'typeorm';
import { getDataSourceToken } from '@nestjs/typeorm';

describe('questions', () => {
  let app: INestApplication;
  let userTestManger: UsersTestManager;
  let questionsTestManager: QuestionsTestManager;
  let gamesTestManager: GamesTestManager;

  beforeAll(async () => {
    const result = await initSettings((moduleBuilder) =>{
      return moduleBuilder
    });
    app = result.app;
    userTestManger = result.userTestManger;
    questionsTestManager = result.questionsTestManager;
    gamesTestManager = result.gamesTestManager;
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

//   //POST Connect current user to existing random pending pair or create new pair which will be waiting second player
//   it('✅should create first player and create new game and POST /pair-game-quiz/pairs/connection', async () => {
//     const tokens = await userTestManger.createAndLoginSeveralUsers(1);
//     const response = await gamesTestManager.createConnection( tokens[0].accessToken );

//     expect(response).toEqual({
//       id: expect.any(String),
//       firstPlayerProgress: {
//         answers:  expect.any(Array),
//         player:  expect.any(Object),
//         score: 0
//       },
//       secondPlayerProgress: null,
//       questions: null,
//       status: GameStatus.PendingSecondPlayer,
//       pairCreatedDate: expect.any(String),
//       startGameDate: null,
//       finishGameDate: null
//     });    
//   })
  
//   it('✅should create second player and connection to game in GameStatus = PendingSecondPlayer POST /pair-game-quiz/pairs/connection', async () => {
//     await questionsTestManager.createSeveralQuestionsAndPublished( 7 );
//     const tokens = await userTestManger.createAndLoginSeveralUsers( 2 );
//     const firstPlayerConnection = await gamesTestManager.createConnection( tokens[0].accessToken );
//     const secondPlayerConnection = await gamesTestManager.createConnection( tokens[1].accessToken );

//     expect(secondPlayerConnection).toEqual({
//       id: expect.any(String),
//       firstPlayerProgress: {
//         answers:  expect.any(Array),
//         player:  expect.any(Object),
//         score: 0
//       },
//       secondPlayerProgress: {
//         answers:  expect.any(Array),
//         player:  expect.any(Object),
//         score: 0
//       },
//       questions: expect.any(Array),
//       status: GameStatus.Active,
//       pairCreatedDate: expect.any(String),
//       startGameDate: expect.any(String),
//       finishGameDate: null
//     });    
//   })

//   it('❌403 Forbidden should not create player if current user is already participating in active pair POST /pair-game-quiz/pairs/connection', async () => {
//     const tokens = await userTestManger.createAndLoginSeveralUsers(1);
//     await gamesTestManager.createConnection( tokens[0].accessToken );
//     await gamesTestManager.createConnection( tokens[0].accessToken, HttpStatus.FORBIDDEN );
//   })

//   // POST Send answer for next not answered question in active pair
//   it('✅should Send answer for next not answered question in active pair POST /pair-game-quiz/pairs/my-current/answers', async () => {
//     await questionsTestManager.createSeveralQuestionsAndPublished( 5 );
//     const tokens = await userTestManger.createAndLoginSeveralUsers( 2 );
//     await gamesTestManager.createConnection( tokens[0].accessToken );
//     await gamesTestManager.createConnection( tokens[1].accessToken );
//     const answer = await gamesTestManager.createAnswer( tokens[0].accessToken, 'test');

//     expect(answer).toEqual({
//       questionId:	expect.any(String),
//       answerStatus:	AnswerStatus.Incorrect,
//       addedAt: expect.any(String)
//     });    
//   })
  
//   it('❌403 Forbidden should not Send answer If current user is not inside active pair POST /pair-game-quiz/pairs/my-current/answers', async () => {
//     const tokens = await userTestManger.createAndLoginSeveralUsers(1);
//     await gamesTestManager.createAnswer( tokens[0].accessToken, '', HttpStatus.FORBIDDEN );
//   })

//   // GET Returns current unfinished user game
//     it('✅should return current unfinished user game GET /pair-game-quiz/pairs/my-current', async () => {
//       const tokens = await userTestManger.createAndLoginSeveralUsers( 1 );
//       const userInfo = await userTestManger.me(tokens[0].accessToken);
//       await gamesTestManager.createConnection( tokens[0].accessToken );
//       const { body: responseBody } = await request(app.getHttpServer())
//         .get(`/pair-game-quiz/pairs/my-current`)
//         .auth(tokens[0].accessToken, { type: 'bearer' })
//         .expect(HttpStatus.OK);

//       expect(responseBody).toEqual({
//         id: expect.any(String),
//         firstPlayerProgress: {
//           answers:  expect.any(Array),
//           player:  expect.any(Object),
//           score: 0
//         },
//         secondPlayerProgress: null,
//         questions: null,
//         status: GameStatus.PendingSecondPlayer,
//         pairCreatedDate: expect.any(String),
//         startGameDate: null,
//         finishGameDate: null
//       });    

//       expect( responseBody.firstPlayerProgress.player.id ).toBe( userInfo.userId );
//   })

//   it('❌404 NOT FOUND If no active pair for current user GET /pair-game-quiz/pairs/my-current', async () => {
//     const tokens = await userTestManger.createAndLoginSeveralUsers( 1 );
//     await request(app.getHttpServer())
//       .get(`/pair-game-quiz/pairs/my-current`)
//       .auth(tokens[0].accessToken, { type: 'bearer' })
//       .expect(HttpStatus.NOT_FOUND);
//   })
  
//   //GET Returns game by id
//     it('✅should return current game GET /pair-game-quiz/pairs/{id}', async () => {
//       const tokens = await userTestManger.createAndLoginSeveralUsers( 1 );
//       const userInfo = await userTestManger.me(tokens[0].accessToken);
//       const game = await gamesTestManager.createConnection( tokens[0].accessToken );
//       const { body: responseBody } = await request(app.getHttpServer())
//         .get(`/pair-game-quiz/pairs/${game.id}`)
//         .auth(tokens[0].accessToken, { type: 'bearer' })
//         .expect(HttpStatus.OK);

//       expect(responseBody).toEqual({
//         id: expect.any(String),
//         firstPlayerProgress: {
//           answers:  expect.any(Array),
//           player:  expect.any(Object),
//           score: 0
//         },
//         secondPlayerProgress: null,
//         questions: null,
//         status: GameStatus.PendingSecondPlayer,
//         pairCreatedDate: expect.any(String),
//         startGameDate: null,
//         finishGameDate: null
//       });    

//       expect( responseBody.firstPlayerProgress.player.id ).toBe( userInfo.userId );
//   })

//   it('❌404 NOT FOUND If game not found GET /pair-game-quiz/pairs/{id} ', async () => {
//     const tokens = await userTestManger.createAndLoginSeveralUsers( 1 );
//     await request(app.getHttpServer())
//       .get(`/pair-game-quiz/pairs/999`)
//       .auth(tokens[0].accessToken, { type: 'bearer' })
//       .expect(HttpStatus.NOT_FOUND);
//   })

//   it('❌Forbidden should not return game GET /pair-game-quiz/pairs/{id}', async () => {
//     const tokens = await userTestManger.createAndLoginSeveralUsers( 2 );
//     const game = await gamesTestManager.createConnection( tokens[0].accessToken );
//     await request(app.getHttpServer())
//       .get(`/pair-game-quiz/pairs/${game.id}`)
//       .auth(tokens[1].accessToken, { type: 'bearer' })
//       .expect(HttpStatus.FORBIDDEN);
//   })

//   // POST -> "/pair-game-quiz/pairs/my-current/answers", 
//   // GET -> "/pair-game-quiz/pairs/id: 
//   // create 3 games 
//     it('✅should return current after all answer GET /pair-game-quiz/pairs/my-current', async () => {
//       //correct answers ['1', 'one', 'один']
//       await questionsTestManager.createSeveralQuestionsAndPublished( 7 );
//       const tokens = await userTestManger.createAndLoginSeveralUsers( 6 );
//       const player1Game1 = await gamesTestManager.createConnection( tokens[0].accessToken );
//       const player2Game1 = await gamesTestManager.createConnection( tokens[1].accessToken );
//       const gameId1 = player1Game1.id;
//       const player1Game2 = await gamesTestManager.createConnection( tokens[2].accessToken );
//       const player2Game2 = await gamesTestManager.createConnection( tokens[3].accessToken );
//       const gameId2 = player1Game2.id;
//       const player1Game3 = await gamesTestManager.createConnection( tokens[4].accessToken );
//       //const player2Game3 = await gamesTestManager.createConnection( tokens[5].accessToken );
//       const gameId3 = player1Game3.id;

//       const answer1Player1Game1Correct = await gamesTestManager.createAnswer( tokens[0].accessToken, '1');
//       const answer2Player1Game1Correct = await gamesTestManager.createAnswer( tokens[0].accessToken, '1');
//       const answer3Player1Game1InCorrect = await gamesTestManager.createAnswer( tokens[0].accessToken, '3');
//       const answer1Player2Game1Correct = await gamesTestManager.createAnswer( tokens[1].accessToken, '1');
//       const answer2Player2Game1InCorrect = await gamesTestManager.createAnswer( tokens[1].accessToken, '3');
//       const answer3Player2Game1InCorrect = await gamesTestManager.createAnswer( tokens[1].accessToken, '3');      
//       const answer4Player1Game1InCorrect = await gamesTestManager.createAnswer( tokens[0].accessToken, '3');
//       const answer5Player1Game1InCorrect = await gamesTestManager.createAnswer( tokens[0].accessToken, '3');
//       const answer4Player2Game1Correct = await gamesTestManager.createAnswer( tokens[1].accessToken, '1');
//       const answer5Player2Game1Correct = await gamesTestManager.createAnswer( tokens[1].accessToken, '1');
//       const game1 = await gamesTestManager.getGameById( tokens[1].accessToken, Number(gameId1) )

//       const answer1Player1Game2Correct = await gamesTestManager.createAnswer( tokens[2].accessToken, '1');
//       const game2 = await gamesTestManager.getGameById( tokens[2].accessToken, Number(gameId2) )

//       const player2Game3 = await gamesTestManager.createConnection( tokens[1].accessToken );      
//       const answer1Player1Game3Correct = await gamesTestManager.createAnswer( tokens[4].accessToken, '1');
//       const answer2Player1Game3InCorrect = await gamesTestManager.createAnswer( tokens[4].accessToken, '3');
//       const answer1Player2Game3Correct = await gamesTestManager.createAnswer( tokens[1].accessToken, '1');
//       const answer2Player2Game3InCorrect = await gamesTestManager.createAnswer( tokens[1].accessToken, '3');
//       const answer3Player2Game3InCorrect = await gamesTestManager.createAnswer( tokens[1].accessToken, '3');
//       const answer4Player2Game3InCorrect = await gamesTestManager.createAnswer( tokens[1].accessToken, '3');      
//       const answer5Player2Game3InCorrect = await gamesTestManager.createAnswer( tokens[1].accessToken, '3');
//       const answer3Player1Game3Correct = await gamesTestManager.createAnswer( tokens[4].accessToken, '1');
//       const answer4Player1Game3InCorrect = await gamesTestManager.createAnswer( tokens[4].accessToken, '3');
//       const answer5Player1Game3InCorrect = await gamesTestManager.createAnswer( tokens[4].accessToken, '3');
//       const game3 = await gamesTestManager.getGameById( tokens[4].accessToken, Number(gameId3) )

//       expect( game1.status ).toBe( GameStatus.Finished );
//       expect( game1.firstPlayerProgress.score ).toBe( 3 );
//       expect( game1.secondPlayerProgress?.score ).toBe( 3 );
//       expect( game2.status ).toBe( GameStatus.Active );
//       expect( game2.firstPlayerProgress.score ).toBe( 1 );
//       expect( game2.secondPlayerProgress?.score ).toBe( 0 );
//       expect( game3.status ).toBe( GameStatus.Finished );
//       expect( game3.firstPlayerProgress.score ).toBe( 2 );
//       expect( game3.secondPlayerProgress?.score ).toBe( 2 );
//   })
 
// //UNAUTHORIZED
//   it('❌401 Unauthorized should not create connection return POST /pair-game-quiz/pairs/connection', async () => {
//     await request(app.getHttpServer())
//     .post(`/pair-game-quiz/pairs/connection`)
//     .send()
//     .expect(HttpStatus.UNAUTHORIZED);
//   });

//   it('❌401 Unauthorized should not create answer return POST /pair-game-quiz/pairs/my-current/answers', async () => {
//     await request(app.getHttpServer())
//     .post(`/pair-game-quiz/pairs/my-current/answers`)
//     .send()
//     .expect(HttpStatus.UNAUTHORIZED);
//   });

//   it('❌401 Unauthorized should not get game return GET /pair-game-quiz/pairs/{id}', async () => {
//     await request(app.getHttpServer())
//     .get(`/pair-game-quiz/pairs/999`)
//     .expect(HttpStatus.UNAUTHORIZED);
//   });

//   it('❌401 Unauthorized should not get game return GET /pair-game-quiz/pairs/my-current', async () => {
//     await request(app.getHttpServer())
//     .get(`/pair-game-quiz/pairs/my-current`)
//     .expect(HttpStatus.UNAUTHORIZED);
//   });

  it('✅should return current user statistic GET /pair-game-quiz/users/my-statistic', async () => {
      //correct answers ['1', 'one', 'один']
      await questionsTestManager.createSeveralQuestionsAndPublished( 5 );
      const tokens = await userTestManger.createAndLoginSeveralUsers( 4 );
      const user1 = await userTestManger.me(tokens[0].accessToken);

      const player1Game1 = await gamesTestManager.createConnection( tokens[0].accessToken );
      const player2Game1 = await gamesTestManager.createConnection( tokens[1].accessToken );
      const gameId1 = player1Game1.id;      
      await gamesTestManager.createAnswer( tokens[0].accessToken, '3');
      await gamesTestManager.createAnswer( tokens[0].accessToken, '3');
      await gamesTestManager.createAnswer( tokens[0].accessToken, '3');
      await gamesTestManager.createAnswer( tokens[1].accessToken, '1');
      await gamesTestManager.createAnswer( tokens[1].accessToken, '3');
      await gamesTestManager.createAnswer( tokens[1].accessToken, '3');      
      await gamesTestManager.createAnswer( tokens[0].accessToken, '3');
      await gamesTestManager.createAnswer( tokens[1].accessToken, '3');
      await gamesTestManager.createAnswer( tokens[1].accessToken, '1');
      await gamesTestManager.createAnswer( tokens[0].accessToken, '3');
      const game1 = await gamesTestManager.getGameById( tokens[1].accessToken, Number(gameId1) )

      // const dataSource = app.get<DataSource>(getDataSourceToken());
      // const stat = await dataSource.query('SELECT * FROM statistics');// WHERE "userId" = $1', [user1.userId]);
      // console.log(stat);

      const { body: responseBody } = await request(app.getHttpServer())
            .get(`/pair-game-quiz/users/my-statistic`)
            .auth(tokens[1].accessToken, { type: 'bearer' })
            .expect(HttpStatus.OK);
      
      expect( game1.status ).toBe( GameStatus.Finished );
      expect( responseBody.sumScore ).toBe( 3 );
      expect( responseBody.avgScores ).toBe( 3 );
      expect( responseBody.gamesCount ).toBe( 1 );
      expect( responseBody.winsCount ).toBe( 1 );
      expect( responseBody.lossesCount ).toBe( 0 );
      expect( responseBody.drawsCount ).toBe( 0 );
  })
  
})
