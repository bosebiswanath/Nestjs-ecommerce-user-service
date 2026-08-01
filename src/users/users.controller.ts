import { Body, Controller, Post, Get, Query, Param, Patch, Delete } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody, ApiResponse, } from '@nestjs/swagger';

import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { GetUsersDto } from './dto/get-users.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {

    constructor(
        private readonly usersService: UsersService,
    ) { }

    /**
     * Register User
     */
    @Post('register')
    @ApiOperation({
        summary: 'Register a new user',
        description: 'Creates a new user account.',
    })
    @ApiBody({
        type: CreateUserDto,
    })
    @ApiResponse({
        status: 201,
        description: 'User registered successfully.',
    })
    @ApiResponse({
        status: 400,
        description: 'Validation failed or duplicate email/phone.',
    })
    async register(
        @Body() createUserDto: CreateUserDto,
    ) {
        return await this.usersService.register(
            createUserDto,
        );
    }

    /**
     * Get User
    */

    @Get()
    @ApiOperation({
        summary: 'Get all users',
    })
    @ApiResponse({
        status: 200,
        description: 'Users fetched successfully.',
    })
    async findAll(
        @Query() query: GetUsersDto,
    ) {
        return await this.usersService.findAll(
            query,
        );
    }

    /**
     * Get User By ID
    */

    @Get(':id')
    @ApiOperation({
        summary: 'Get User By ID',
    })
    @ApiResponse({
        status: 200,
        description: 'User fetched successfully.',
    })
    @ApiResponse({
        status: 400,
        description: 'User not found.',
    })
    async findOne(
        @Param('id') id: string,
    ) {
        return await this.usersService.findOne(id);
    }


    /**
        * Update User By ID
    */
    @Patch(':id')
    @ApiOperation({
        summary: 'Update User',
    })
    @ApiResponse({
        status: 200,
        description: 'User updated successfully.',
    })
    @ApiResponse({
        status: 404,
        description: 'User not found.',
    })
    async update(
        @Param('id') id: string,
        @Body() updateUserDto: UpdateUserDto,
    ) {
        return await this.usersService.update(
            id,
            updateUserDto,
        );
    }


    /**
        * Delete User By ID
    */

    @Delete(':id')
    @ApiOperation({
        summary: 'Delete User',
    })
    @ApiResponse({
        status: 200,
        description: 'User deleted successfully.',
    })
    @ApiResponse({
        status: 404,
        description: 'User not found.',
    })
    async remove(
        @Param('id') id: string,
    ) {
        return await this.usersService.remove(id);
    }
}