import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { Store } from '../../models/store';
import moment from 'moment';

@Injectable()
export class TableProvider {
  private userId: string;
  private storeId: string;
  private bookingId: string;
  private bookingCollection: AngularFirestoreCollection<TableOpening>;

  constructor(public afs: AngularFirestore) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;

    this.bookingCollection = this.afs.collection<TableOpening>('tableOpenings',
      ref => ref.where('userId', '==', this.userId).orderBy('createdAt', 'desc'));

  }

  //create new booking
  registerTableOpening(storeId: string, bookingId: string, tableNumber : number, guestQuantity: number, observations: string) {
    let now = moment();
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    this.afs.collection<TableOpening>('tableOpenings').add({
      userId: this.userId,
      storeId: storeId,
      bookingId: bookingId,
      tableNumber: tableNumber,
      guestQuantity: guestQuantity,
      bookingObservations: observations,
      openedAt: createdAt
    });
  }

  all() {
    return this.bookingCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as TableOpening;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
