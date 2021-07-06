import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Card } from '../../models/card';
import { ErrorLog } from '../../models/ErrorLog';
import { PaymentReference, PaymentStatus } from '../../models/paymentReference';
import { GeneralProvider } from '../API/general/general';
import { API_URL } from '../constants';
import { LogProvider } from '../log/log';
import { IPaymentProvider } from './../interfaces/IPayentProvider';

@Injectable()
export class MercadoPagoProvider implements IPaymentProvider{

  constructor(public afs: AngularFirestore, public http: HttpClient, public logProvider: LogProvider,
    public generalProvider: GeneralProvider) {
  }

  async saveCard(cardToken) {
    const token = await this.generalProvider.getJsonWebToken();
      const url = API_URL + 'api/Mercadopago/Cards';
      const body = { CardToken: cardToken };
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      return this.http.post(url, body, options).toPromise();
  }

  async getCards() : Promise<Card[]> {
    const token = await this.generalProvider.getJsonWebToken();
      const url = API_URL + 'api/Mercadopago/Cards';
      const options = { headers: new HttpHeaders().append('Authorization', token) };
      return this.http.get<Card[]>(url, options).toPromise();
  }

  async deleteCard(card : Card) : Promise<Card[]> {
    const token = await this.generalProvider.getJsonWebToken();
      const url = API_URL + 'api/Mercadopago/Cards';
      const options = {
        headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
        params: { cardId: card.Id.toString() }
      };
      return this.http.delete<Card[]>(url, options).toPromise();
  }

  createPaymentReference() {
    return new Promise<string>(async (resolve, reject) => {
      const paymentReference: PaymentReference = { status: PaymentStatus.IN_PROCESS, paymentId: 0 };
      try {
        const docRef = await this.afs.collection('paymentsReference').add(paymentReference);
        return resolve(docRef.id);
      } catch (e) {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          page: "PaymentProvider",
          function: "createPaymentReference L232",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
        return reject(e);
      }
    });
  }

  listenPaymentReference(reference: string) {
    return this.afs.collection("paymentsReference").doc<PaymentReference>(reference).valueChanges();
  }
}
