import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Payment } from "../../models/payment";
import { User } from "../../models/user";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';

@Injectable()
export class PaymentProvider {
  private userId: string;
  private paymentCollection: AngularFirestoreCollection<Payment>;

  constructor(public afs: AngularFirestore) {

  }

  init(userId) {
    this.userId = userId;
    this.paymentCollection = this.afs.collection<Payment>('payments',
      ref => ref.where('userId', '==', this.userId).orderBy('createdAt', 'desc'));
  }

  add(user: User, tableOpening: TableOpening) {
    console.log('grabo el payment desde provider');
    let now = moment();
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    let topening = JSON.parse(JSON.stringify(tableOpening));
        this.afs.collection<Payment>('payments').add({
          userId : this.userId,
          user : user,
          tableOpening : topening,
          mailSended : false,
          status : "Confirmed",
          totalToPay : tableOpening.totalToPay,
          payMethod : tableOpening.payMethod,
          paymentDate: createdAt
        })
        .catch((err) => {
            console.log(err.message); // something bad happened
        });
  }

  all() {
    return this.paymentCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Payment;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
