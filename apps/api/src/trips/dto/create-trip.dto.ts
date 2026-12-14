import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsDateString, IsInt, IsNumber, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from 'class-validator';

export class DestinationSelectionDto {
  @IsString() cityId!: string;
  @IsInt() @Min(1) @Max(14) nights!: number;
}

export class CreateTripDto {
  @IsString() @MaxLength(120) title!: string;
  @IsString() @MaxLength(120) origin!: string;
  @IsOptional() @IsDateString() startDate?: string;
  @IsOptional() @IsDateString() endDate?: string;
  @IsOptional() @IsNumber() @Min(0) @Max(100000) budgetEur?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(12) travelers?: number;
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(4) @ValidateNested({ each: true }) @Type(() => DestinationSelectionDto) destinations!: DestinationSelectionDto[];
}
