import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


export class GetUsersDto {

    @ApiPropertyOptional()
    page?: number;

    @ApiPropertyOptional()
    limit?: number;

    @ApiPropertyOptional()
    search?: string;

    @ApiPropertyOptional()
    status?: boolean;

    @ApiPropertyOptional()
    role?: string;

    @ApiPropertyOptional()
    gender?: string;

    @ApiPropertyOptional()
    sort?: string;

    @ApiPropertyOptional()
    order?: string;

}