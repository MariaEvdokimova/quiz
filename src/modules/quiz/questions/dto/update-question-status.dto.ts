import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean } from "class-validator";

export class UpdateQuestionStatusDto {
  @ApiProperty({
      example: 'true',
    })
  @IsBoolean()
  published:	boolean;
}
