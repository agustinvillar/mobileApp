import { IPaymentProvider } from './../interfaces/IPayentProvider';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { GeneralProvider } from '../API/general/general';
import { LogProvider } from '../log/log';
import { API_URL, HTTP_RESPONSE_401 } from '../constants';
import { PaymentReference, PaymentStatus } from '../../models/paymentReference';
import { ErrorLog } from '../../models/ErrorLog';
import { Card } from '../../models/card';
import { Events } from 'ionic-angular';

@Injectable()
export class MercadoPagoProvider implements IPaymentProvider{

  constructor(public afs: AngularFirestore, public http: HttpClient, public logProvider: LogProvider,
    public generalProvider: GeneralProvider, public events: Events) {
  }

  saveCard(cardToken) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Mercadopago/Cards';
      const body = { CardToken: cardToken };
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      return this.http.post(url, body, options).toPromise().catch((e)=>{
        if(e.status==HTTP_RESPONSE_401){
          this.events.publish('user:logout');
          throw (e);
        };
        throw (e);
      });
    })
  }

  getCards() : Promise<Card[]> {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Mercadopago/Cards';
      const options = { headers: new HttpHeaders().append('Authorization', token) };
      return this.http.get<Card[]>(url, options).toPromise();
    });
  }

  deleteCard(card : Card) : Promise<Card[]> {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Mercadopago/Cards';
      const options = {
        headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
        params: { cardId: card.Id.toString() }
      };
      return this.http.delete<Card[]>(url, options).toPromise();
    });
  }

  createPaymentReference() {
    return new Promise<string>((resolve, reject) => {
      const paymentReference: PaymentReference = { status: PaymentStatus.IN_PROCESS, paymentId: 0 };
      this.afs.collection('paymentsReference').add(paymentReference).then((docRef) => {
        return resolve(docRef.id);
      }).catch(e => {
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
      });
    });
  }

  listenPaymentReference(reference: string) {
    return this.afs.collection("paymentsReference").doc<PaymentReference>(reference).valueChanges();
  }
}
