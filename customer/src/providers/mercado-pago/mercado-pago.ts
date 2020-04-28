import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { GeneralProvider } from '../API/general/general';
import { LogProvider } from '../log/log';
import { API_URL } from '../constants';
import { Store, PAYMENT_PROVIDER } from '../../models/store';
import { PayGeoPayPage } from '../../pages/pay-geo-pay/pay-geo-pay';
import { PayMercadoPagoPage } from '../../pages/pay-mercado-pago/pay-mercado-pago';
import { PaymentReference, PaymentStatus } from '../../models/paymentReference';
import { ErrorLog } from '../../models/ErrorLog';


@Injectable()
export class MercadoPagoProvider {

  constructor(public afs: AngularFirestore, public http: HttpClient, public logProvider: LogProvider,
    private generalProvider: GeneralProvider) {
  }

  saveCard(cardToken) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/SaveCard';
      const body = { CardToken: cardToken };
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      return this.http.post(url, body, options).toPromise();
    })
  }

  getCards() {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/GetCards';
      const options = { headers: new HttpHeaders().append('Authorization', token) };
      return this.http.get<any>(url, options).toPromise();
    });
  }

  deleteCard(cardId) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/DeleteCard';
      const options = {
        headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token),
        params: { cardId: cardId }
      };
      return this.http.delete<any>(url, options).toPromise();
    });
  }

  updateFirebaseIdPayment(firebaseId, paymentId) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/SetFirebaseId';
      const body = { FirebaseId: firebaseId, PaymentId: paymentId };
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      return this.http.put(url, body, options).toPromise();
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
          // userId: this.user.email,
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
}
