import { Transform } from 'class-transformer';
import { BaseQueryParams } from '../../../../../core/dto/base.query-params.input-dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsOptional, IsString } from 'class-validator';

//наследуемся от класса BaseQueryParams, где уже есть pageNumber, pageSize и т.п.
export class GetTopGamesQueryParams extends BaseQueryParams {
  @ApiPropertyOptional({
    type: [String],
    default: ['avgScores desc', 'sumScore desc'],
    example: ['avgScores desc', 'sumScore desc'],
  })
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  @Transform(({ value }) => {
    if (!value) {
      return ["avgScores desc", "sumScore desc"];
    }
    return Array.isArray(value) ? value : [value];
  })
  sort: string[] = ["avgScores desc", "sumScore desc"];

}
