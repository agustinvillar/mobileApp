import { Store } from './../../models/store';
import { Card } from './../../models/card';
import { IPaymentProvider } from './../interfaces/IPayentProvider';
import { API_URL } from './../constants';
import { GeneralProvider } from './../API/general/general';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable()
export class GeoPayProvider implements IPaymentProvider {

  constructor(public http: HttpClient, public generalProvider: GeneralProvider) {

  }

  deleteCard(cardId: any): Promise<Card[]> {
    throw new Error("Method not implemented.");
  }

  getCards(store: Store): Promise<Card[]> {
    return new Promise<Card[]>((resolve, reject) => {
      if (store && store.merchantId) {
        return this.clientCards(store.merchantId).then(response => {
          if (response && response.Cards && response.Cards.length > 0)
            response.Cards[0].SessionToken = response.SessionToken;
          return resolve(response.Cards);
        }).catch(e => {
          return reject(e);
        });
      } else {
        return reject('Se nesecita especificar un restorán para obtener las tarjetas.')
      }
    });
  }

  clientCards(merchantId: string) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/GeoPay/ClientCards';
      const options = {
        headers: new HttpHeaders().append('Authorization', token),
        params: new HttpParams().append('merchantId', merchantId)
      };
      return this.http.get<{ SessionToken: string, NetId: string, CardsCode: string, Cards: Card[] }>(url, options)
        .toPromise();
    });
  }

  pay(sessionToken: string, cardToken: string, amount: number, cardCVV?: string, tip?: number) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/GeoPay/Payment';
      const options = {
        headers: new HttpHeaders().append('Authorization', token),
        params: new HttpParams().append('Content-Type', 'application/json')
      };
      const body = {
        "SessionToken": sessionToken,
        "CardToken": cardToken,
        "Amount": amount,
        "CardCVV": cardCVV,
        "TipAmount": tip
      };
      return this.http.post<any>(url, body, options).toPromise();
    });
  }

}
