import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class UpdatePasswordResetDto {

    @ApiProperty()
    @IsString()
    @IsNotEmpty()
    passwordResetToken: string;

    @ApiProperty({
        example: '2026-08-02T18:30:00.000Z',
    })
    @IsDateString()
    passwordResetExpires: string;

}