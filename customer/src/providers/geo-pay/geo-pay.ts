import { Card } from './../../models/card';
import { IPaymentProvider } from './../interfaces/IPayentProvider';
import { API_URL } from './../constants';
import { GeneralProvider } from './../API/general/general';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable()
export class GeoPayProvider implements IPaymentProvider {

  constructor(public http: HttpClient, public generalProvider: GeneralProvider) {

  }

  deleteCard(cardId: any): Promise<Card[]> {
    throw new Error("Method not implemented.");
  }

  getCards(): Promise<Card[]> {
    throw new Error("Method not implemented.");
  }

  getClientEmail() {
    //ClientId => Email del Usuario
    //ClientTypeId => Tipo de Id. Ej: Email, CI, Pasaporte
    //NetId => Id comercio en Geocomm
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/GeoPay/Client';
      const options = { headers: new HttpHeaders().append('Authorization', token) };
      return this.http.get<{ ClientId: string, ClientTypeId: string, NetId: string }>(url, options).toPromise();
    });
  }

}
