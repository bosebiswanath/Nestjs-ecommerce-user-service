import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';

import { UsersService } from './users.service';

@Controller()
export class UsersGrpcController {
    constructor(
        private readonly usersService: UsersService,
    ) {}

    @GrpcMethod('UserService', 'GetUserByEmail')
    async getUserByEmail(data: { email: string }) {
        const user = await this.usersService.findByEmail(
            data.email,
        );

        if (!user) {
            return null;
        }

        return {
            id: user._id.toString(),
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            password: user.password,
            roles: user.roles,
            status: user.status,
        };
    }


    @GrpcMethod('UserService', 'UpdatePassword')
    async updatePassword(data: {
        userId: string;
        password: string;
    }) {

        return this.usersService.updatePassword(
            data.userId,
            data.password,
        );
    }


    @GrpcMethod('UserService', 'SaveRefreshToken')
    async saveRefreshToken(data: {
        userId: string;
        refreshToken: string;
    }) {
        return this.usersService.updateRefreshToken(
            data.userId,
            data.refreshToken,
        );
    }

    @GrpcMethod('UserService', 'GetUserById')
    async getUserById(data: {
        userId: string;
    }) {
        return this.usersService.getUserByIdForAuth(
            data.userId,
        );
    }


    @GrpcMethod('UserService', 'SavePasswordResetToken')
    async savePasswordResetToken(data: {
        userId: string;
        passwordResetToken: string;
        passwordResetExpires: string;
    }) {
         console.log('gRPC SavePasswordResetToken Request:', data);
        return this.usersService.updatePasswordResetToken(
            data.userId,
            {
                passwordResetToken: data.passwordResetToken,
                passwordResetExpires: data.passwordResetExpires,
            },
        );
    }


    @GrpcMethod('UserService', 'VerifyResetToken')
    async verifyResetToken(data: {
        resetToken: string;
    }) {
        return this.usersService.verifyResetToken({
            resetToken: data.resetToken,
        });
    }


    @GrpcMethod('UserService', 'ClearPasswordResetData')
    async clearPasswordResetData(data: {
        userId: string;
    }) {
        return this.usersService.clearPasswordResetData(
            data.userId,
        );
    }



}