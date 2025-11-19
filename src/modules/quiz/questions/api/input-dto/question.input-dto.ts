import { ApiProperty } from "@nestjs/swagger";
import { bodyConstraints } from "../../domain/entities/question.entity";
import { IsStringWithTrim } from "@src/core/decorators/validation/is-string-with-trim";
import { ArrayMinSize, IsArray, IsString } from "class-validator";
import { Type } from "class-transformer";

export class CreateQuestionInputDto {
  @ApiProperty({
    minLength: bodyConstraints.minLength,
    maxLength: bodyConstraints.maxLength,
    example: 'Сколько различных значений может принимать тип данных boolean в JavaScript?',
  })
  @IsStringWithTrim(bodyConstraints.minLength, bodyConstraints.maxLength)
  body: string;

  @ApiProperty({
    example: ["2", "два", "two", "true и false", "true,false"]
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  @Type(() => String)
  correctAnswers: string[];
}
