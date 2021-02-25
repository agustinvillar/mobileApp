import { Injectable } from '@angular/core';
import { Country } from '../../models/country';

@Injectable()
export class CountryProvider {
  private countries: Country[] = [new Country({
    code: "+598",
    name: 'Uruguay',
    flag: 'uy'
  }), new Country({
    code: "+54",
    name: 'Argentina',
    flag: 'ar'
  }), new Country({
    code: "+55",
    name: 'Brasil',
    flag: 'br'
  }), new Country({
    code: "+56",
    name: 'Chile',
    flag: 'cl'
  }), new Country({
    code: "+57",
    name: 'Colombia',
    flag: 'co'
  }), new Country({
    code: "+51",
    name: 'Perú',
    flag: 'pe'
  }), new Country({
    code: "+593",
    name: 'Ecuador',
    flag: 'ec'
  }), new Country({
    code: "+52",
    name: 'México',
    flag: 'mx'
  }), new Country({
    code: "+595",
    name: 'Paraguay',
    flag: 'py'
  }), new Country({
    code: "+58",
    name: 'Venezuela',
    flag: 've'
  }), new Country({
    code: "+1",
    name: 'Estados Unidos',
    flag: 'us'
  }), new Country({
    code: "+591",
    name: 'Bolivia',
    flag: 'bo'
  }), new Country({
    code: "+34",
    name: 'España',
    flag: 'es'
  }), new Country({
    code: "+1",
    name: 'Canadá',
    flag: 'ca'
  }), new Country({
    code: "+33",
    name: 'Francia',
    flag: 'fr'
  }), new Country({
    code: "+351",
    name: 'Portugal',
    flag: 'pt'
  }), new Country({
    code: "+39",
    name: 'Italia',
    flag: 'it'
  }), new Country({
    code: "+49",
    name: 'Alemania',
    flag: 'de'
  }), new Country({
    code: "+81",
    name: 'Japón',
    flag: 'jp'
  }), new Country({
    code: "+86",
    name: 'China',
    flag: 'cn'
  })]

  getCountries(){
    return this.countries;
  }

}
