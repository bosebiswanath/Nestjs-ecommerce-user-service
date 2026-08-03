import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyResetTokenDto {

    @ApiProperty({
        example: '8d1ab3d4e5f6...',
    })
    @IsString()
    @IsNotEmpty()
    resetToken: string;

}