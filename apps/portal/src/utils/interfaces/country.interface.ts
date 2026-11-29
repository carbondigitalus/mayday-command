// NPM Modules
import { IsNumber, IsString, IsUUID } from 'class-validator';
import 'reflect-metadata';

export default class Country {
    @IsUUID()
    id: string;

    @IsString()
    name: string;

    @IsString()
    alpha2: string;

    @IsString()
    alpha3: string;

    @IsNumber()
    phone: number;
}
