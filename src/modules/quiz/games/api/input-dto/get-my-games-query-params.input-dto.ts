import { IsEnum } from 'class-validator';
import { BaseQueryParams } from '../../../../../core/dto/base.query-params.input-dto';
import { GamesSortBy } from './games-sort-by';

//наследуемся от класса BaseQueryParams, где уже есть pageNumber, pageSize и т.п.
export class GetMyGamesQueryParams extends BaseQueryParams {
  @IsEnum(GamesSortBy)
  sortBy = GamesSortBy.PairCreatedDate;  
}
