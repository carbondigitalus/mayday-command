// NPM Modules
import { IsNotEmpty, IsString } from 'class-validator';
import 'reflect-metadata';

export default class BusinessCategory {
    @IsNotEmpty()
    id: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    slug: string;
}
