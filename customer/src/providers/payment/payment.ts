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
import { PaymentReference, PaymentStatus } from '../../models/paymentReference';
import { API_URL } from '../constants';
import { ErrorLog } from '../../models/ErrorLog';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import firebase from 'firebase';

@Injectable()
export class PaymentProvider {
  private userId: string;
  private paymentCollection: AngularFirestoreCollection<Payment>;
  private currentUser: User;
  user: User;

  constructor(public afs: AngularFirestore, public http: HttpClient, public logProvider: LogProvider, 
    private generalProvider: GeneralProvider) {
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
        let payment : Payment = {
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

  createPaymentReference() {
    return new Promise<string>((resolve, reject) => {
      const paymentReference: PaymentReference = { status: PaymentStatus.IN_PROCESS, paymentId: 0 };
      this.afs.collection('paymentsReference').add(paymentReference).then((docRef) => {
        return resolve(docRef.id);
      }).catch(e => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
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
}
