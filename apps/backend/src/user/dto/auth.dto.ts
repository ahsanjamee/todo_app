import { tags } from "typia";
import { User } from "@prisma/client";

export type EmailType = string & tags.Format<'email'>;

export type LoginDTO = {
    email: EmailType;
    password: string;
};

export type RegisterDTO = {
    email: EmailType;
    password: string & tags.MinLength<8>;
    name?: string;
};

export type RefreshTokenDto = {
    refreshToken: string;
};
export type AuthResponseDTO = {
    user: User;
    accessToken: string;
    refreshToken: string;
};
