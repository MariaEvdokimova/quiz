import { ApiProperty } from "@nestjs/swagger";
import { IsStringWithTrim } from "@src/core/decorators/validation/is-string-with-trim";
import { ArrayMinSize, IsArray, IsString } from "class-validator";
import { Type } from "class-transformer";
import { bodyConstraints } from "../domain/entities/question.entity";

export class UpdateQuestionInputDto {
  @ApiProperty({
    minLength: bodyConstraints.minLength,
    maxLength: bodyConstraints.maxLength,
    example: 'console.log(1 + "2" + 3) ?',
  })
  @IsStringWithTrim(bodyConstraints.minLength, bodyConstraints.maxLength)
  body: string;

  @ApiProperty({
    example: ["123", "строка 123", "выведет 123"]
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  @Type(() => String)
  correctAnswers: string[];
}
