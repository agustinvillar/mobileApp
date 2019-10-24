import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Payment } from "../../models/payment";
import { User } from "../../models/user";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { HttpClient } from '@angular/common/http';
import { GeneralProvider } from '../API/general/general';

@Injectable()
export class PaymentProvider {
  private userId: string;
  private paymentCollection: AngularFirestoreCollection<Payment>;

  constructor(public afs: AngularFirestore, public http: HttpClient, private generalProvider: GeneralProvider) { }

  init(userId) {
    this.userId = userId;
    this.paymentCollection = this.afs.collection<Payment>('payments',
      ref => ref.where('userId', '==', this.userId).orderBy('paymentDate', 'desc'));
  }
  destroy() {
    this.userId = "";
    this.paymentCollection = null;
  }


  add(user: User, tableOpening: TableOpening, rut: string, debt: number) {
    let tot = tableOpening.totalToPay;
    if (debt) {
      tot = debt;
    }
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
      let topening = JSON.parse(JSON.stringify(tableOpening));
      this.afs.collection<Payment>('payments').add({
        userId: this.userId,
        user: user,
        tableOpening: topening,
        mailSended: false,
        status: "Confirmed",
        totalToPay: tot,
        payMethod: tableOpening.payMethod,
        paymentDate: createdAt,
        rut: rut,
        type: "tableOpening"
      })
        .catch((err) => {
          console.log(err.message);
        });
    });
  }

  addBookingDebt(user: User, debt: number, bookingId: string, payMethod) {
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
      this.afs.collection<Payment>('payments').add({
        userId: this.userId,
        user: user,
        bookingId: bookingId,
        mailSended: false,
        status: "Confirmed",
        totalToPay: debt,
        payMethod: payMethod,
        paymentDate: createdAt,
        type: "bookingDebt"
      })
        .catch((err) => {
          console.log(err.message);
        });
    });
  }

  addTA(user: User, taOpening: TakeAwayOpening) {
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
      let topening = JSON.parse(JSON.stringify(taOpening));
      this.afs.collection<Payment>('payments').add({
        userId: this.userId,
        user: user,
        taOpening: topening,
        mailSended: false,
        status: "Confirmed",
        totalToPay: taOpening.totalToPay,
        payMethod: taOpening.payMethod,
        paymentDate: createdAt,
        type: "takeAway"
      })
        .catch((err) => {
          console.log(err.message);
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
  async addCreditCard(status, card): Promise<number> {
    //* Add credit card to backend.
    return new Promise<number>(resolve => {
      if (status != 200)
        return resolve(500);
      //! Url API backend.
      this.http.post("https://localhost:5001/api/cards/", card)
        .subscribe(res => {
          return resolve(200);
        },
          error => {
            return resolve(500);
          });
    })
  }
}
