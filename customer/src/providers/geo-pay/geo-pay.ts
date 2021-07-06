import { Store } from './../../models/store';
import { Card } from './../../models/card';
import { IPaymentProvider } from './../interfaces/IPayentProvider';
import { API_URL } from './../constants';
import { GeneralProvider } from './../API/general/general';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { DateTime } from 'ionic-angular';

@Injectable()
export class GeoPayProvider implements IPaymentProvider {

  constructor(private afs: AngularFirestore, public http: HttpClient, public generalProvider: GeneralProvider) {

  }

  async deleteCard(card: Card, store?: Store): Promise<Card[]> {
    const token = await this.generalProvider.getJsonWebToken();
      const url = API_URL + 'api/GeoPay/Cards';
      const options = {
        headers: new HttpHeaders().append('Authorization', token),
        params: new HttpParams().append('sessionToken', card.SessionToken)
          .append('cardToken', card.Token)
          .append('merchantId', store.merchantId)
      };
      return new Promise<Card[]>(async (resolve, reject) => {
        try {
          const response = await this.http.delete<{ SessionToken: string, NetId: string, CardsCode: string, Cards: Card[] }>(url, options).toPromise()
          if (response && response.Cards && response.Cards.length > 0) {
            response.Cards.forEach(c => {
              c.SessionToken = response.SessionToken;
            });
          }
          return resolve(response.Cards);
        } catch (e) {
          return reject(e);
        }
      });
  }

  getCards(store: Store): Promise<Card[]> {
    return new Promise<Card[]>(async (resolve, reject) => {
      if (store && store.merchantId) {
        try {
          const response = await this.clientCards(store.merchantId);
          if (response && response.Cards && response.Cards.length > 0) {
            response.Cards.forEach(c => {
              c.SessionToken = response.SessionToken;
            });
          }
          return resolve(response.Cards);
        } catch (e) {
          return reject(e);
        }
      } else {
        return reject('Se nesecita especificar un restorán para obtener las tarjetas.')
      }
    });
  }

  async clientCards(merchantId: string) {
    const token = await this.generalProvider.getJsonWebToken();
      const url = API_URL + 'api/GeoPay/Cards';
      const options = {
        headers: new HttpHeaders().append('Authorization', token),
        params: new HttpParams().append('merchantId', merchantId)
      };
      return this.http.get<{ SessionToken: string, NetId: string, CardsCode: string, Cards: Card[], Email: string, CallbackUrl: string }>(url, options)
        .toPromise();
  }

  async pay(sessionToken: string, cardToken: string, amount: number, cardBrand: string,
    storeId: string, type: number, card: Card, entityId: string, tip?: number, cardCVV?: string,
    fingerPrint?: string, offerCuponIds?: string[], discountAmount?: number) {
      const token = await this.generalProvider.getJsonWebToken();
      const url = API_URL + 'api/GeoPay/Payment';
      const options = {
        headers: new HttpHeaders().append('Authorization', token),
        params: new HttpParams().append('Content-Type', 'application/json')
      };
      const body = {
        "SessionToken": sessionToken,
        "CardToken": cardToken,
        "Amount": amount - (tip ? tip : 0),
        "CardCVV": cardCVV,
        "TipAmount": tip,
        "CardBrand": cardBrand,
        "StoreId": storeId,
        "Card": card,
        "Type": type,
        "EntityId": entityId,
        "FingerPrint": fingerPrint,
        "OfferCupons": JSON.stringify(offerCuponIds),
        "DiscountAmount": discountAmount
      };
      return this.http.post<number>(url, body, options).toPromise();
  }

  async authorizePayment(sessionToken: string, cardToken: string, amount: number, cardBrand: string,
    storeId: string, type: number, card: Card, entityId: string, tip?: number, cardCVV?: string,
    fingerPrint?: string, offerCuponIds?: string[], discountAmount?: number) {
      const token = await this.generalProvider.getJsonWebToken()
      const url = API_URL + 'api/GeoPay/AuthorizePayment';
      const options = {
        headers: new HttpHeaders().append('Authorization', token),
        params: new HttpParams().append('Content-Type', 'application/json')
      };
      const body = {
        "SessionToken": sessionToken,
        "CardToken": cardToken,
        "Amount": amount - (tip ? tip : 0),
        "CardCVV": cardCVV,
        "TipAmount": tip,
        "CardBrand": cardBrand,
        "StoreId": storeId,
        "Card": card,
        "Type": type,
        "EntityId": entityId,
        "FingerPrint": fingerPrint,
        "OfferCupons": JSON.stringify(offerCuponIds),
        "DiscountAmount": discountAmount
      };
      return this.http.post<number>(url, body, options).toPromise();
  }

  createGeopayAddCardReference() {
    return new Promise<string>(async (resolve, reject) => {
      try {
        const ref = await this.afs.collection('geopayCards').add({ created: Date.now() });
        return resolve(ref.id);
      } catch (e) {
        return reject(e)
      }
    });
  }

  listenAddCardReference(id: string) {
    return this.afs.collection('geopayCards').doc<any>(id).valueChanges();
  }

}
