export class PlayerAnswersInfoView {
  playerId: number;
  userId: number; 
  gameId: number;
  cntAnswers: number; 
  cntCorrectAnswers: number; 
  lastCreatedAt: string;
  isMoreThan10Sec?: boolean;
}