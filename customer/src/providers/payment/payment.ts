import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Payment } from "../../models/payment";
import { User } from "../../models/user";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { map } from 'rxjs/operators';

@Injectable()
export class PaymentProvider {
  private userId: string;
  private paymentCollection: AngularFirestoreCollection<Payment>;

  constructor(public afs: AngularFirestore) {}

  init(userId) {
    this.userId = userId;
    this.paymentCollection = this.afs.collection<Payment>('payments',
      ref => ref.where('userId', '==', this.userId).orderBy('paymentDate', 'desc'));
  }
  destroy(){
    this.userId = "";
    this.paymentCollection = null;
  }


  add(user: User, tableOpening: TableOpening, rut: string) {

    let now = moment();
    let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
    let topening = JSON.parse(JSON.stringify(tableOpening));
        this.afs.collection<Payment>('payments').add({
          userId : this.userId,
          user : user,
          tableOpening : topening,
          mailSended : false,
          status : "Confirmed",
          totalToPay : tableOpening.totalToPay,
          payMethod : tableOpening.payMethod,
          paymentDate: createdAt,
          rut:rut,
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
          userId : this.userId,
          user : user,
          taOpening : topening,
          mailSended : false,
          status : "Confirmed",
          totalToPay : taOpening.totalToPay,
          payMethod : taOpening.payMethod,
          paymentDate: createdAt,
          type: "takeAway"
        })
        .catch((err) => {
            console.log(err.message);
        });
  }

  all() {
    return this.paymentCollection.snapshotChanges().pipe(map(actions => {
      return actions.map((a:any) => {
        const data = a.payload.doc.data() as Payment;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    }));
  }
}
