import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { Table } from "../../models/table";
import { Store } from '../../models/store';
import { StoreProvider } from "../store/store";
import { Observable } from "rxjs/Observable";
import moment from 'moment';

@Injectable()
export class TableProvider {
  private userId: string;
  private storeId: string;
  private bookingId: string;
  private bookingCollection: AngularFirestoreCollection<TableOpening>;
  private tableCollection: AngularFirestoreCollection<Table>;
  tables: Observable<Table>;

  constructor(public afs: AngularFirestore,public storeProvider: StoreProvider) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;
  }

  checkStoreAvailability(store: Store){
    console.log("verifica la disponibilidad ", store);
    let hasAvailability = false;
    this.tableCollection = this.afs.collection<Table>('tables', ref => ref.where('storeId', '==', store.id));
    this.tables = this.all();
    this.tables.subscribe(snapshot => {
      for (let i = 0; i < snapshot.length; i++)
      {
        console.log("las mesas ", snapshot[i]);
        if (!snapshot[i].isBusy){

          hasAvailability = true;
        }
      }
      // let store = this.storeProvider.get(storeId);
      console.log("las mesas ", hasAvailability);
      this.storeProvider.setStoreAvailability(store.id,hasAvailability );
    });
  }

  setTableinUse(store: Store, tableNumber: number){
    let hasAvailability = false;
    this.tableCollection = this.afs.collection<Table>('tables', ref => ref.where('storeId', '==', store.id));
    this.tables = this.all();
    this.tables.subscribe(snapshot => {
      for (let i = 0; i < snapshot.length; i++)
      {
        if (snapshot[i].numberId == tableNumber ){
          return this.afs.doc('tables/' + snapshot[i].id).update({'isBusy': true}).
          then(function(docRef) {
            for (let e = 0; e < snapshot.length; e++)
            {
              console.log("las mesas ", snapshot[e]);
              if (!snapshot[e].isBusy){

                hasAvailability = true;
              }
            }

          });

        }
      }

    });
    console.log("las mesas ", hasAvailability);
    this.storeProvider.setStoreAvailability(store.id,hasAvailability );
  }

  //create new booking
  registerTableOpening(store: Store, bookingId: string, tableNumber : number, guestQuantity: number, observations: string) {
    let now = moment();
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    this.afs.collection<TableOpening>('tableOpenings').add({
      userId: this.userId,
      storeId: store.id,
      bookingId: bookingId,
      tableNumber: tableNumber,
      guestQuantity: guestQuantity,
      bookingObservations: observations,
      openedAt: createdAt
    });
  }

  all() {
    return this.tableCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as Table;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
