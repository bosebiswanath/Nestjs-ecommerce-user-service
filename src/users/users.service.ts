import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';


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
}