// import { Injectable } from '@angular/core';
// import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
// import { TableOpening } from "../../models/tableOpening";
// import { Table } from "../../models/table";
// import { Store } from '../../models/store';
// import { StoreProvider } from "../store/store";
// import { Observable } from "rxjs/Observable";
// import moment from 'moment';
//
// @Injectable()
// export class TableMovementsProvider {
//   private userId: string;
//   private storeId: string;
//   private bookingId: string;
//   private tableOpeningCollection: AngularFirestoreCollection<TableOpening>;
//   private tableCollection: AngularFirestoreCollection<Table>;
//   tables: Observable<Table>;
//
//   constructor(public afs: AngularFirestore,public storeProvider: StoreProvider) {
//
//   }
//
//   // find orders by userId, sort by created time
//   init(userId) {
//     this.userId = userId;
//     this.tableOpeningCollection = this.afs.collection<TableOpening>('orders',
//       ref => ref.where('userId', '==', this.userId).orderBy('createdAt', 'desc'));
//   }
//
//
//   //create new booking
//   registerTableOpening(store: Store, bookingId: string, tableNumber : number, guestQuantity: number, observations: string) {
//     let now = moment();
//     let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
//     this.afs.collection<TableOpening>('tableOpenings').add({
//       userId: this.userId,
//       storeId: store.id,
//       bookingId: bookingId,
//       tableNumber: tableNumber,
//       guestQuantity: guestQuantity,
//       bookingObservations: observations,
//       openedAt: createdAt
//     });
//   }
//
//   all() {
//     return this.tableCollection.snapshotChanges().map(actions => {
//       return actions.map(a =>  {
//         const data = a.payload.doc.data() as tableNumber;
//         const id = a.payload.doc.id;
//         return {id, ...data};
//       });
//     });
//   }
//
// }
