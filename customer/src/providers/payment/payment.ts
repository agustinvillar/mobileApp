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
import { API_URL } from '../../app/app.module';
import { PaymentReference } from '../../models/paymentReference';

@Injectable()
export class PaymentProvider {
  private userId: string;
  private paymentCollection: AngularFirestoreCollection<Payment>;
  private currentUser: User;
  user: User;

  constructor(public afs: AngularFirestore, public http: HttpClient, public logProvider: LogProvider, private generalProvider: GeneralProvider) {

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
          storeId: topening.storeId,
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
      }).catch(err => {
        this.generalProvider.getServerIncremental().then(time => {
          let errors = {
            error: err,
            date: time,
            userId: this.user.email,
            page: "PaymentProvider",
            function: "add L58",
            module: "mobileApp"
          }
          this.logProvider.addError(errors)
          this.generalProvider.logErrors(errors).then(res => { return true; });
          this.generalProvider.sendErrorViaEmail(errors);
        });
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
      }).catch(err => {
        this.generalProvider.getServerIncremental().then(time => {
          let errors = {
            error: err,
            date: time,
            userId: this.user.email,
            page: "PaymentProvider",
            function: "addBookingDebt L97",
            module: "mobileApp"
          }
          this.logProvider.addError(errors)
          this.generalProvider.logErrors(errors).then(res => { return true; });
          this.generalProvider.sendErrorViaEmail(errors);
        });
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
      }).catch((err) => {
        this.generalProvider.getServerIncremental().then(time => {
          let errors = {
            error: err,
            date: time,
            userId: this.user.email,
            page: "PaymentProvider",
            function: "addTA L137",
            module: "mobileApp"
          }
          this.logProvider.addError(errors)
          this.generalProvider.logErrors(errors).then(res => { return true; });
          this.generalProvider.sendErrorViaEmail(errors);
        });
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

  saveCard(cardToken, email, userId) {
    return new Promise((resolve, reject) => {
      const body = { CardToken: cardToken, UserId: userId, Email: email };
      const url = API_URL + 'api/Payments/SaveCard';
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      this.http.post(url, body, options).subscribe(response => {
        return resolve(response);
      }, error => {
        if (error.status === 200) {
          return resolve();
        }
        return reject(error);
      })
    });
  }

  getCards(email) {
    return new Promise((resolve, reject) => {
      const url = API_URL + 'api/Payments/GetCards';
      this.http.get(url, { params: { email: email } }).subscribe(cards => {
        return resolve(cards);
      }, error => {
        return reject(error);
      });
    });
  }

  deleteCard(cardId, email) {
    return new Promise((resolve, reject) => {
      const url = API_URL + 'api/Payments/DeleteCard';
      this.http.delete(url, { params: { cardId: cardId, email: email } }).subscribe(response => {
        return resolve();
      }, error => {
        if (error.status == 200)
          return resolve();
        return reject(error);
      });
    });
  }
  updateFirebaseIdPayment(firebaseId, paymentId) {
    return new Promise((resolve, reject) => {
      const url = API_URL + 'api/Payments/SetFirebaseId';
      const body = {
        FirebaseId: firebaseId,
        PaymentId: paymentId
      };
      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };
      this.http.put(url, body, options).subscribe(response => {
        return resolve();
      }, error => {
        if (error.status == 200)
          return resolve();
        return reject(error);
      });
    });
  }

  createPaymentReference() {
    return new Promise<string>((resolve, reject) => {
      const paymentReference: PaymentReference = { status: 'IN_PROCESS', paymentId: 0 };
      this.afs.collection('paymentsReference').add(paymentReference).then((docRef) => {
        return resolve(docRef.id);
      }).catch(error => {
        this.generalProvider.getServerIncremental().then(time => {
          let errors = {
            error: error,
            date: time,
            userId: this.user.email,
            page: "PaymentProvider",
            function: "createPaymentReference L232",
            module: "mobileApp"
          }
          this.logProvider.addError(
            errors
          )
          this.generalProvider.logErrors(errors).then(res => {
            return true;
          });
          this.generalProvider.sendErrorViaEmail(errors);
        });
        return reject(error);
      });
    });
  }

  payWithCash(email, amount, storeId, tipo, propina) {
    const url = API_URL + 'api/Payments/Cash';
    const body = {
      Email: email,
      Amount: amount,
      StoreId: storeId,
      Tipo: tipo,
      IsCreditCard: false,
      Propina: propina
    };
    const options = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
    return this.http.post(url, body, options).toPromise();
  }
  payDebtWithCash(debt) {
    // FRANKIE
    // const url = API_URL + 'api/Payments/Cash';
    // const body = {
    //   Email: email,
    //   Amount: amount,
    //   StoreId: storeId,
    //   Tipo: tipo,
    //   IsCreditCard: false
    // };
    // const options = {
    //   headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    // };
    return new Promise<number>((resolve, reject) => {
      reject();
    });
  }

  getPaymentInfo(paymentId: number) {
    const url = API_URL + 'api/Payments/GetPaymentFromMercadoPago';
    return this.http.get(url, {
      params: new HttpParams().append('paymentId', paymentId + ''),
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    }).toPromise<any>();
  }
}
