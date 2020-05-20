import { IPaymentProvider } from './../interfaces/IPayentProvider';
import { MercadoPagoProvider } from './../mercado-pago/mercado-pago';
import { GeoPayProvider } from './../geo-pay/geo-pay';
import { Card } from './../../models/card';
import { PayMercadoPagoPage } from './../../pages/pay-mercado-pago/pay-mercado-pago';
import { GeoPayAddCardPage } from './../../pages/geo-pay-add-card/geo-pay-add-card';
import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Payment } from "../../models/payment";
import { User } from "../../models/user";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { LogProvider } from '../log/log';
import { GeneralProvider } from '../API/general/general';
import { API_URL } from '../constants';
import { ErrorLog } from '../../models/ErrorLog';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import firebase from 'firebase';
import { Store, PAYMENT_PROVIDER } from '../../models/store';
import { PayGeoPayPage } from '../../pages/pay-geo-pay/pay-geo-pay';
import { MercadoPagoAddCardPage } from '../../pages/mpCardAdd/mpCardAdd';

@Injectable()
export class PaymentProvider {

  private readonly DEFAULT_PAYMENT_PAGE = PayMercadoPagoPage;
  private readonly DEFAULT_ADDCARD_PAGE = MercadoPagoAddCardPage;

  private userId: string;
  private paymentCollection: AngularFirestoreCollection<Payment>;
  private currentUser: User;
  private user: User;
  private gateway: IPaymentProvider;

  constructor(public afs: AngularFirestore, public http: HttpClient, public logProvider: LogProvider,
    public generalProvider: GeneralProvider, public geopay: GeoPayProvider, private mercadopago: MercadoPagoProvider) {
    this.gateway = this.mercadopago;
  }

  init(userId) {
    this.userId = userId;
    this.paymentCollection = this.afs.collection<Payment>('payments',
      ref => ref.where('userId', '==', this.userId).orderBy('paymentDate', 'desc'));
    this.afs.doc<User>('customers/' + this.userId).valueChanges().take(1).subscribe(user => {
      this.user = user;
    })
  }
  destroy() {
    this.userId = "";
    this.paymentCollection = null;
  }
  getCurrentUser() {
    return this.currentUser;
  }


  add(user: User, tableOpening: TableOpening, rut: string, debt: number, paymentId: number) {
    let tot = tableOpening.totalToPay;
    if (debt) {
      tot = debt;
    }
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
      let topening = JSON.parse(JSON.stringify(tableOpening));

      this.getPaymentInfo(paymentId).then(pay => {
        let payment: Payment = {
          userId: this.userId,
          user: user,
          tableOpening: topening,
          mailSended: false,
          status: "Confirmed",
          totalToPay: tot,
          paymentDate: createdAt,
          rut: rut,
          type: "tableOpening",
          payMethod: pay.PaymentMethod,
          paymentType: pay.PaymentType,
        };
        if (pay.Card) {
          payment.expirationMonth = pay.Card.ExpirationMonth
          payment.expirationYear = pay.Card.ExpirationYear
          payment.firstSixDigits = pay.Card.FirstSixDigits
          payment.lastFourDigits = pay.Card.LastFourDigits
        }
        this.afs.collection<Payment>('payments').add(payment).catch(err => { throw err; });
      }).catch(e => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "PaymentProvider",
          function: "add L58",
          module: "mobileApp"
        }
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
  }

  addBookingDebt(user: User, debt: number, payMethod, paymentId: number) {
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");

      this.getPaymentInfo(paymentId).then(payment => {
        this.afs.collection<Payment>('payments').add({
          userId: this.userId,
          user: user,
          mailSended: false,
          status: "Confirmed",
          totalToPay: debt,
          paymentDate: createdAt,
          type: "bookingDebt",
          payMethod: payment.PaymentMethod,
          paymentType: payment.PaymentType,
          expirationMonth: payment.Card.ExpirationMonth,
          expirationYear: payment.Card.ExpirationYear,
          firstSixDigits: payment.Card.FirstSixDigits,
          lastFourDigits: payment.Card.LastFourDigits
        }).catch((err) => { throw err; });
      }).catch(e => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "PaymentProvider",
          function: "addBookingDebt L97",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
  }

  addTA(user: User, taOpening: TakeAwayOpening, paymentId: number) {
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
      let topening = JSON.parse(JSON.stringify(taOpening));

      this.getPaymentInfo(paymentId).then(payment => {
        this.afs.collection<Payment>('payments').add({
          userId: this.userId,
          user: user,
          taOpening: topening,
          mailSended: false,
          status: "Confirmed",
          totalToPay: taOpening.totalToPay,
          paymentDate: createdAt,
          type: "takeAway",
          payMethod: payment.PaymentMethod,
          paymentType: payment.PaymentType,
          expirationMonth: payment.Card.ExpirationMonth,
          expirationYear: payment.Card.ExpirationYear,
          firstSixDigits: payment.Card.FirstSixDigits,
          lastFourDigits: payment.Card.LastFourDigits
        }).catch(error => { throw error; })
      }).catch((e) => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "PaymentProvider",
          function: "addTA L137",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      });
    });
  }

  all() {
    return this.paymentCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Payment;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  updateFirebaseIdTableOpeningPayment(paymentId, tfId, toId) {
    return firebase.firestore().runTransaction(t => {
      const tFReference = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + tfId)
      return t.get(tFReference.ref)
        .then(doc => {
          let tableFamily = doc.data();
          for (let to of tableFamily.tableOpenings) {
            if (to.id == toId) {
              to.paymentId = paymentId;
            }
          }
          return t.update(tFReference.ref, {
            tableOpenings: tableFamily.tableOpenings
          });
        });
    });
  }

  updateFirebaseIdTakeAwayPayment(paymentId, taId) {
    return this.afs.doc<TakeAwayOpening>('takeAwayOpenings/' + taId).update({
       paymentId:paymentId,
     })
   }

  payWithCash(email, amount, storeId, tipo, propina) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/Cash';
      const body = {
        Email: email,
        Amount: amount,
        StoreId: storeId,
        Tipo: tipo,
        IsCreditCard: false,
        Tip: propina
      };
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      return this.http.post(url, body, options).toPromise();
    });
  }

  getPaymentInfo(paymentId: number) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/GetPaymentFromMercadoPago';
      const options = {
        params: new HttpParams().append('paymentId', paymentId + ''),
        headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token)
      }
      return this.http.get<any>(url, options).toPromise();
    });
  }

  refundByOrder(orderId) {	
    return this.generalProvider.getJsonWebToken().then(token => {	
      const url = API_URL + '/api/Payments/RefundCustomer';	
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };	
      const body = { Id: orderId };	
      return this.http.post<any>(url, body, options).toPromise();	
    });	
  }
  
  refundBooking(bookingRef: string){
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + '/api/Payments/RefundBooking';
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      const body = { Id: bookingRef };
      return this.http.post<any>(url, body, options).toPromise();
    });
  }

  getPaymentPage(store?: Store): any {
    if (store && store.paymentProvider)

      return store.paymentProvider === PAYMENT_PROVIDER.GEOPAY ? PayGeoPayPage
        : store.paymentProvider === PAYMENT_PROVIDER.MERCADO_PAGO ? PayMercadoPagoPage
          : this.DEFAULT_PAYMENT_PAGE;

    return this.DEFAULT_PAYMENT_PAGE;
  }

  getAddCardPage(store?: Store): any {
    if (store && store.paymentProvider)

      return store.paymentProvider === PAYMENT_PROVIDER.GEOPAY ? GeoPayAddCardPage
        : store.paymentProvider === PAYMENT_PROVIDER.MERCADO_PAGO ? MercadoPagoAddCardPage
          : this.DEFAULT_ADDCARD_PAGE;

    return this.DEFAULT_ADDCARD_PAGE;
  }

  setEntityToPayment(firebaseId, paymentId) {
    return this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Payments/SetFirebaseId';
      const body = { FirebaseId: firebaseId, PaymentId: paymentId };
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      return this.http.put(url, body, options).toPromise();
    });
  }

  deleteCard(cardId: any, store?: Store): Promise<Card[]> {

    if (!store && this.gateway)
      return this.gateway.deleteCard(cardId);

    if (!this.gateway || !store)
      return Promise.reject('No hay provedor de pago o store');

    if (store && store.paymentProvider == PAYMENT_PROVIDER.GEOPAY)
      this.gateway = this.geopay;

    return this.gateway.deleteCard(cardId);
  }

  getCards(store?: any): Promise<Card[]> {
    if (!store && this.gateway)
      return this.gateway.getCards(store);

    if (!this.gateway || !store)
      return Promise.reject('No hay provedor de pago o store');

    if (store && store.paymentProvider == PAYMENT_PROVIDER.GEOPAY)
      this.gateway = this.geopay;

    return this.gateway.getCards(store);
  }

}
