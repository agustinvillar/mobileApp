import { ICountry } from "./country.interface";

export class Country implements ICountry{
    code: string;
    name: string;
    flag?: string;
    get flagUrl(): string {
        return `https://lipis.github.io/flag-icon-css/flags/4x3/${this.flag}.svg`;
    }

    constructor(country: ICountry){
        this.code = country.code;
        this.name = country.name;
        this.flag = country.flag;
    }
}