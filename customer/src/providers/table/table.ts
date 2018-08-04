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
  private tableOpened: TableOpening;
  private bookingCollection: AngularFirestoreCollection<TableOpening>;
  private tableOpeningCollection: AngularFirestoreCollection<TableOpening>;
  private tableCollection: AngularFirestoreCollection<Table>;
  tables: Observable<Table>;
  tablesOpening: Observable<TableOpening>;

  constructor(public afs: AngularFirestore,public storeProvider: StoreProvider) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;
    this.tableOpeningCollection = this.afs.collection<TableOpening>('tableOpenings',
      ref => ref.where('userId', '==', this.userId));
  }

  // getCurrentTableOpening(){
  //   return this.allTheOpenings().subscribe(tablesOpening => this.tablesOpening = tablesOpening);
  //   // return this.tableOpeningCollection.find(e => e.closed = false);
  // }

//TODO: ESTO HAY QUE CORREGIRLO URGENTE. HAY QUE NOTIFICAR A LA APP ADMIN Y MANDARLE EL NUMERO DE MESA A ABRIR!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  setTableinUse(store: Store, tableNumber: number){
  console.log("voy a ocupar mesa ", store, tableNumber);
    store.tables[tableNumber-1].isBusy = true;
    this.afs.doc('stores/' + store.id).update(store).
      then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
  }

  getCurrentTableOpening(){
    console.log("las aperturas son ", this.tablesOpening);
    return this.tablesOpening[0];
  }

  setTableFree(store: Store, tableNumber: number){
    console.log("Liberar mesa ", store, tableNumber);
    store.tables[tableNumber-1].isBusy = false;
    this.afs.doc('stores/' + store.id).update(store).
      then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
  }

  // setTableOpeningClosed()

  //create new booking
  registerTableOpening(store: Store, bookingId: string, tableNumber : number, guestQuantity: number, observations: string) {
    let now = moment();
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    let tableOpening = {
      userId: this.userId,
      storeId: store.id,
      bookingId: bookingId,
      tableNumber: tableNumber,
      guestQuantity: guestQuantity,
      bookingObservations: observations,
      closed: false,
      openedAt: createdAt
    };
    console.log("creo el opening ", tableOpening);

    this.afs.collection<TableOpening>('tableOpenings').add(tableOpening)
    .then(docRef => {
    console.log("Document written with ID: ", docRef.id);
    tableOpening.id = docRef.id;

    });
    return tableOpening;
  }

  closeTableOpening(tableOpening: TableOpening){
    console.log("cierro el opening ", tableOpening);
    tableOpening.closed = true;
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(tableOpening);
  }

  allTheOpenings(){
    return this.tableOpeningCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as TableOpening;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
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
