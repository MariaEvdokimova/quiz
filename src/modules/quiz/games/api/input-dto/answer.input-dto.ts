import { ApiProperty } from "@nestjs/swagger";
import { IsString } from "class-validator";

export class CreateAnswerInputDto {
  @ApiProperty({
    example: 'true',
  })
  @IsString()
  answer: string;
}
