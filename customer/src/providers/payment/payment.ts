import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Payment } from "../../models/payment";
import { User } from "../../models/user";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable()
export class PaymentProvider {
  private userId: string;
  private paymentCollection: AngularFirestoreCollection<Payment>;

  constructor(public afs: AngularFirestore, public http: HttpClient) { }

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
    let now = moment();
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
  }

  addTA(user: User, taOpening: TakeAwayOpening) {
    let now = moment();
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

  payTakeAwayOpening(takeAwayOpeningId, storeId, cardToken, cupon, paymentMethod, email, cuotas) {
    return new Promise((resolve, reject) => {
      const body = {
        TakeAwayOpeningId: takeAwayOpeningId,
        CardToken: cardToken,
        Email: email,
        StoreId: storeId,
        Cupon: cupon,
        PaymentMethod: paymentMethod,
        Cuotas: cuotas
      };
      const url = 'https://localhost:44391/api/Payments/TakeAway';

      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };

      this.http.post(url, body, options).subscribe(response => {
        return resolve();
      }, error => {
        if (error.status === 200) {
          return resolve();
        }
        return reject(error);
      });
    });
  }

  payTableOpening(tableOpeningId, storeId, cardToken, cupon, propina, paymentMethod, email, cuotas) {
    return new Promise((resolve, reject) => {
      const body = {
        TableOpeningId: tableOpeningId,
        CardToken: cardToken,
        Email: email,
        StoreId: storeId,
        Cupon: cupon,
        PorcentajePropina: propina,
        PaymentMethod: paymentMethod,
        Cuotas: cuotas
      };
      const url = 'https://localhost:44391/api/Payments/TableOpening';

      const options = {
        headers: new HttpHeaders({ 'Content-Type': 'application/json' })
      };

      this.http.post(url, body, options).subscribe(response => {
        return resolve();
      }, error => {
        if (error.status === 200) {
          return resolve();
        }
        return reject(error);
      });
    });
  }
}
