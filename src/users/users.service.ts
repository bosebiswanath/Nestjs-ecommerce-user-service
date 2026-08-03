import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdatePasswordResetDto } from './dto/update-password-reset.dto';
import { VerifyResetTokenDto } from './dto/verify-reset-token.dto';

@Injectable()
export class UsersService {
    private readonly SALT_ROUNDS = 10;
    constructor(
        @InjectModel(User.name)
        private readonly userModel: Model<UserDocument>,
    ) { }

    // Register User
    async register(createUserDto: CreateUserDto) {

        try {

            // Normalize input
            const email = createUserDto.email.toLowerCase().trim();
            const phone = createUserDto.phone?.trim();

            // Check Email
            const emailExists = await this.userModel.findOne({
                email,
            });

            if (emailExists) {
                throw new BadRequestException(
                    'Email already registered.',
                );
            }

            // Check Phone
            if (phone) {

                const phoneExists = await this.userModel.findOne({
                    phone,
                });

                if (phoneExists) {
                    throw new BadRequestException(
                        'Phone number already exists.',
                    );
                }

            }

            // Hash Password
            const hashedPassword = await bcrypt.hash(
                createUserDto.password,
                this.SALT_ROUNDS,
            );

            // Create User
            const user = await this.userModel.create({
                ...createUserDto,
                email,
                phone,
                password: hashedPassword,
            });

            // Return Response
            return {
                id: user._id,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                phone: user.phone,
                gender: user.gender,
                profileImage: user.profileImage,
                roles: user.roles,
                status: user.status,
                emailVerified: user.emailVerified,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
            };

        } catch (error) {

            console.error(error);

            if (error instanceof BadRequestException) {
                throw error;
            }

            throw new BadRequestException(
                'Failed to create user.',
            );

        }

    }


    // Get All Users
    async findAll(query: any) {

        try {

            const {
                page = 1,
                limit = 10,
                search,
                status,
                role,
                gender,
                sort = 'createdAt',
                order = 'desc',
            } = query;

            const filter: any = {};

            // Search by First Name, Last Name or Email
            if (search) {

                filter.$or = [
                    {
                        firstName: {
                            $regex: search,
                            $options: 'i',
                        },
                    },
                    {
                        lastName: {
                            $regex: search,
                            $options: 'i',
                        },
                    },
                    {
                        email: {
                            $regex: search,
                            $options: 'i',
                        },
                    },
                ];

            }

            // Status Filter
            if (status !== undefined) {
                filter.status = status === 'true';
            }

            // Role Filter
            if (role) {
                filter.roles = role;
            }

            // Gender Filter
            if (gender) {
                filter.gender = gender;
            }

            const skip =
                (Number(page) - 1) * Number(limit);

            const users = await this.userModel
                .find(filter)
                .select('-password')
                .sort({
                    [sort]: order === 'asc' ? 1 : -1,
                })
                .skip(skip)
                .limit(Number(limit));

            const total =
                await this.userModel.countDocuments(filter);

            return {

                users,

                pagination: {

                    total,

                    page: Number(page),

                    limit: Number(limit),

                    totalPages: Math.ceil(
                        total / Number(limit),
                    ),

                },

            };

        } catch (error) {

            console.error(error);

            throw new BadRequestException(
                'Failed to fetch users.',
            );

        }

    }


    // Get User By ID
    async findOne(id: string) {
        try {
            const user = await this.userModel.findById(id).select('-password');
            if (!user) {
                throw new BadRequestException(
                    'User not found.',
                );
            }
            return user;
        } catch (error) {
            console.error(error);
            if (error instanceof BadRequestException) {
                throw error;
            }
            throw new NotFoundException(
                'User not found.',
            );
        }

    }


    // Update User
    async update(id: string, updateUserDto: UpdateUserDto) {

        try {

            const user = await this.userModel.findById(id);

            if (!user) {
                throw new NotFoundException('User not found.');
            }

            // Normalize email & phone
            const email = updateUserDto.email?.toLowerCase().trim();
            const phone = updateUserDto.phone?.trim();

            // Duplicate Email Check
            if (email) {

                const emailExists = await this.userModel.findOne({
                    email,
                    _id: { $ne: id },
                });

                if (emailExists) {
                    throw new BadRequestException(
                        'Email already registered.',
                    );
                }

                updateUserDto.email = email;
            }

            // Duplicate Phone Check
            if (phone) {

                const phoneExists = await this.userModel.findOne({
                    phone,
                    _id: { $ne: id },
                });

                if (phoneExists) {
                    throw new BadRequestException(
                        'Phone number already exists.',
                    );
                }

                updateUserDto.phone = phone;
            }

            // Hash Password if updated
            if (updateUserDto.password) {

                updateUserDto.password = await bcrypt.hash(
                    updateUserDto.password,
                    this.SALT_ROUNDS,
                );

            }

            const updatedUser = await this.userModel.findByIdAndUpdate(
                id,
                updateUserDto,
                {
                    new: true,
                },
            ).select('-password');

            return updatedUser;

        } catch (error) {

            console.error(error);

            if (
                error instanceof BadRequestException ||
                error instanceof NotFoundException
            ) {
                throw error;
            }

            throw new BadRequestException(
                'Failed to update user.',
            );

        }

    }


    // Delete User (Soft Delete)
    async remove(id: string) {
        try {
            const user = await this.userModel.findById(id);
            if (!user) {
                throw new NotFoundException(
                    'User not found.',
                );
            }
            await this.userModel.findByIdAndUpdate(
                id,
                {
                    status: false,
                },
                {
                    new: true,
                },
            );
            return {
                message: 'User deleted successfully.',
            };

        } catch (error) {
            console.error(error);
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException(
                'Failed to delete user.',
            );

        }

    }

    // Find By Email
    async findByEmail(email: string) {
        try {
            const user = await this.userModel.findOne({
                email,
                status: true,
            }).select('+password');

            if (!user) {
                throw new NotFoundException(
                    'User not found.',
                );
            }

            return user;
        } catch (error) {
            console.error(error);
            if (
                error instanceof BadRequestException ||
                error instanceof NotFoundException
            ) {
                throw error;
            }

            throw new BadRequestException(
                'Failed to update user.',
            );

        }
    }



    async updateRefreshToken( userId: string, refreshToken: string, ) {
        try {
            const user = await this.userModel.findByIdAndUpdate(
                userId,
                {
                    refreshToken,
                },
                {
                    new: true,
                },
            );

            if (!user) {
                throw new NotFoundException('User not found.');
            }

            return {
                message: 'Refresh token updated successfully.',
            };

        } catch (error) {
            console.error(error);
            if (
                error instanceof NotFoundException ||
                error instanceof BadRequestException
            ) {
                throw error;
            }

            throw new BadRequestException(
                'Failed to update refresh token.',
            );

        }
    }



    async getUserByIdForAuth(userId: string) {
        const user = await this.userModel
            .findById(userId)
            .select('+password');

        if (!user) {
            throw new NotFoundException('User not found.');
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


    async updatePassword( userId: string, password: string, ) {
        const user = await this.userModel.findByIdAndUpdate(
            userId,
            {
                password,
                refreshToken: null,
            },
            {
                new: true,
            },
        );

        if (!user) {
            throw new NotFoundException(
                'User not found.',
            );
        }
        return {
            message: 'Password updated successfully.',
        };

    }



    async updatePasswordResetToken(userId: string, dto: UpdatePasswordResetDto,) {
        const user = await this.userModel.findByIdAndUpdate(
            userId,
            {
                passwordResetToken: dto.passwordResetToken,
                passwordResetExpires: new Date(dto.passwordResetExpires),
            },
            {
                new: true,
            },
        );

        if (!user) {
            throw new NotFoundException(
                'User not found.',
            );
        }

        return {
            message: 'Password reset token saved successfully.',
        };

    }



    async getUsersWithResetToken() {
        try {
            const users = await this.userModel
                .find({
                    passwordResetToken: { $exists: true },
                })
                .select('+passwordResetToken +password');

            return users;
        } catch (error) {
            console.error(error);
            throw new BadRequestException(
                'Failed to fetch users.',
            );

        }
    }


    async verifyResetToken( dto: VerifyResetTokenDto, ) {
        try {
            const users = await this.userModel
                .find({
                    passwordResetToken: {
                        $exists: true,
                        $ne: null,
                    },
                })
                .select('+password +passwordResetToken');

            for (const user of users) {
                const isMatch = await bcrypt.compare(
                    dto.resetToken,
                    user.passwordResetToken,
                );
                if (!isMatch) {
                    continue;
                }

                if (
                    !user.passwordResetExpires ||
                    user.passwordResetExpires < new Date()
                ) {
                    throw new BadRequestException(
                        'Reset token has expired.',
                    );
                }

                return user;
            }

            throw new NotFoundException(
                'Invalid reset token.',
            );

        } catch (error) {

            console.error(error);
            if (
                error instanceof BadRequestException ||
                error instanceof NotFoundException
            ) {
                throw error;
            }

            throw new BadRequestException(
                'Failed to verify reset token.',
            );

        }
    }


    async clearPasswordResetData(userId: string) {
        try {
            const user = await this.userModel.findByIdAndUpdate(
                userId,
                {
                    $unset: {
                        passwordResetToken: "",
                        passwordResetExpires: "",
                        refreshToken: "",
                    },
                },
                {
                    new: true,
                },
            );

            if (!user) {
                throw new NotFoundException(
                    'User not found.',
                );
            }

            return {
                message: 'Password reset data cleared successfully.',
            };

        } catch (error) {

            console.error(error);

            if (error instanceof NotFoundException) {
                throw error;
            }

            throw new BadRequestException(
                'Failed to clear password reset data.',
            );

        }
    }

}