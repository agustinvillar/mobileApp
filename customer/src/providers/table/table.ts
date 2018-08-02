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
    //let storeUpdated = this.storeProvider.get(store.id);
    for (let i = 0; i < store.tables.length; i++)
    {
      if (!store.tables[i].isBusy){
        hasAvailability = true;
      }
    }
    this.storeProvider.setStoreAvailability(store.id,hasAvailability);
  }

  // updateTable(table: Table){
  //   this.currentStore.tables = this.currentStore.tables.filter(obj => obj.numberId !== table.numberId);
  //   this.currentStore.tables.push(table);
  //   this.currentStore.tables.sort((n1,n2) => n1.numberId - n2.numberId);
  //   return this.update(this.currentStore);
  // }

//TODO: ESTO HAY QUE CORREGIRLO URGENTE. HAY QUE NOTIFICAR A LA APP ADMIN Y MANDARLE EL NUMERO DE MESA A ABRIR!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  setTableinUse(store: Store, tableNumber: number){
    let hasAvailability = false;
    let tableToUse = store.tables.find(e => e.numberId === tableNumber);
    store.tables = store.tables.filter(obj => obj.numberId !== tableNumber);
    tableToUse.isBusy = true;
    store.tables.push(tableToUse);
    return this.afs.doc('stores/' + store.id).update(store).
    then(function(docRef) {
      for (let e = 0; e < store.tables.length; e++)
      {
        console.log("las mesas ", store.tables[e]);
        if (!store.tables[e].isBusy){

          hasAvailability = true;
        }
      }
      this.storeProvider.setStoreAvailability(store.id,hasAvailability);
    });
    // this.tableCollection = this.afs.collection<Table>('tables', ref => ref.where('storeId', '==', store.id));
    // this.tables = this.all();
    // this.tables.subscribe(snapshot => {
    //   for (let i = 0; i < snapshot.length; i++)
    //   {
    //     if (snapshot[i].numberId == tableNumber ){
    //       return this.afs.doc('tables/' + snapshot[i].id).update({'isBusy': true}).
          // then(function(docRef) {
          //   for (let e = 0; e < snapshot.length; e++)
          //   {
          //     console.log("las mesas ", snapshot[e]);
          //     if (!snapshot[e].isBusy){
          //
          //       hasAvailability = true;
          //     }
          //   }
          //
          // });
    //
    //     }
    //   }
    //
    // });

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
