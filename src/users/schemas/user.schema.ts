import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

export enum UserRole {
    ADMIN = 'ADMIN',
    CUSTOMER = 'CUSTOMER',
}

export enum Gender {
    MALE = 'MALE',
    FEMALE = 'FEMALE',
    OTHER = 'OTHER',
}

@Schema({
    timestamps: true,
})


export class User {

    @Prop({
        required: true,
        trim: true,
    })
    firstName: string;

    @Prop({
        required: true,
        trim: true,
    })
    lastName: string;

    @Prop({
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    })
    email: string;

    @Prop({
        required: true,
        select: false,
    })
    password: string;

    @Prop({
        unique: true,
        sparse: true,
    })
    phone: string;

    @Prop()
    dateOfBirth: Date;

    @Prop({
        enum: Gender,
    })
    gender: Gender;

    @Prop({
        default: '',
    })
    profileImage: string;

    @Prop({
        type: [String],
        enum: UserRole,
        default: [UserRole.CUSTOMER],
    })
    roles: UserRole[];

    @Prop({
        default: true,
    })
    status: boolean;

    @Prop({
        default: false,
    })
    emailVerified: boolean;

    @Prop()
    lastLogin: Date;

    @Prop({
        select: false,
        default: null,
    })
    refreshToken: string;


    @Prop({
        select: false,
    })
    passwordResetToken: string;

    @Prop()
    passwordResetExpires: Date;


    @Prop()
    createdAt: Date;

    @Prop()
    updatedAt: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);