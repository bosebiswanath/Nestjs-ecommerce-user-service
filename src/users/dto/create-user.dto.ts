import {
    IsArray,
    IsDateString,
    IsEmail,
    IsEnum,
    IsOptional,
    IsString,
    IsBoolean,
    MinLength,
    Matches,
} from 'class-validator';

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { Gender, UserRole } from '../schemas/user.schema';

export class CreateUserDto {

    @ApiProperty({
        example: 'Biswanath',
    })
    @IsString()
    firstName: string;

    @ApiProperty({
        example: 'Bose',
    })
    @IsString()
    lastName: string;

    @ApiProperty({
        example: 'biswanath@gmail.com',
    })
    @IsEmail()
    email: string;

    @ApiProperty({
        example: 'Password@123',
    })
    @MinLength(8)
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/,
        {
            message:
                'Password must contain uppercase, lowercase, number and special character.',
        },
    )
    password: string;

    @ApiPropertyOptional({
        example: '9876543210',
    })
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiPropertyOptional({
        example: '1995-08-15',
    })
    @IsOptional()
    @IsDateString()
    dateOfBirth?: Date;

    @ApiPropertyOptional({
        enum: Gender,
    })
    @IsOptional()
    @IsEnum(Gender)
    gender?: Gender;

    @ApiPropertyOptional({
        example: 'https://example.com/profile.jpg',
    })
    @IsOptional()
    @IsString()
    profileImage?: string;

    @ApiPropertyOptional({
        enum: UserRole,
        isArray: true,
        default: ['CUSTOMER'],
    })
    @IsOptional()
    @IsArray()
    @IsEnum(UserRole, {
        each: true,
    })
    roles?: UserRole[];

    @ApiPropertyOptional({
        default: true,
    })
    @IsOptional()
    @IsBoolean()
    status?: boolean;
}