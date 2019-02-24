import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Payment } from "../../models/payment";
import { User } from "../../models/user";
import { TableOpening } from "../../models/tableOpening";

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
        this.afs.collection<Payment>('payments').add({
          userId : this.userId,
          user : user,
          tableOpening : tableOpening,
          mailSended : false,
          status : "Confirmed",
          totalToPay : tableOpening.totalToPay,
          payMethod : tableOpening.payMethod,
          date: tableOpening.closedAt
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
