import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { Table } from "../../models/table";
import { Store } from '../../models/store';
import { CartStore } from '../../models/cart-store';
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
  currentTableOpening : TableOpening;

  constructor(public afs: AngularFirestore,public storeProvider: StoreProvider) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;
    this.tableOpeningCollection = this.afs.collection<TableOpening>('tableOpenings',
      ref => ref.where('userId', '==', this.userId));
  }

  getUserId(){
    return this.userId;
  }

  setCurrentTableOpening(tableOpening: TableOpening){
    this.currentTableOpening = tableOpening;
  }

//TODO: ESTO HAY QUE CORREGIRLO URGENTE. HAY QUE NOTIFICAR A LA APP ADMIN Y MANDARLE EL NUMERO DE MESA A ABRIR!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  setTableinUse(store: Store, tableNumber: number){
  console.log("voy a ocupar mesa ", store, tableNumber);
    store.tables[tableNumber-1].isBusy = true;
    this.afs.doc('stores/' + store.id).update(store).
      then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
  }

  getCurrentTableOpening(){
    return this.currentTableOpening;
  }

  setTableFree(store: Store, tableNumber: number){
    console.log("Liberar mesa ", store, tableNumber);
    store.tables[tableNumber-1].isBusy = false;
    this.afs.doc('stores/' + store.id).update(store).
      then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
  }

  //create new booking
  registerTableOpening(store: Store, tableOpening: TableOpening) {
    tableOpening.totalToPay = 0;
    tableOpening.waiterNeeded = false;
    let data = JSON.parse(JSON.stringify(tableOpening));
    console.log("creo el opening ", tableOpening);

    this.afs.collection<TableOpening>('tableOpenings').add(data)
    .then(docRef => {
    console.log("Document written with ID: ", docRef.id);
    tableOpening.id = docRef.id;
    this.currentTableOpening = tableOpening;
    data = JSON.parse(JSON.stringify(tableOpening));
    this.afs.doc('tableOpenings/' + docRef.id).update(data);
    });

    return tableOpening;
  }

  closeTableOpening(tableOpening: TableOpening){
    let now = moment();
    let closedAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    tableOpening.closed = true;
    tableOpening.closedAt = closedAt;
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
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

  // create new order
  addOrderToTableOpening(stores: Array<CartStore>, tableOpening: TableOpening, orderTotal: number) {
    console.log("voy a agregar nueva orden al tableopening ");
    let actualTotalPrice = tableOpening.totalToPay + orderTotal;
    tableOpening.totalToPay = actualTotalPrice;
    console.log("estos son los stores: ", stores);
    for (let i in stores) {
      if (stores[i].items.length > 0){
        tableOpening.orders.push({
          userId: this.userId,
          address: 'Null',
          items: stores[i].items,
          store: {
            id: stores[i].id,
            name: stores[i].name
          }
        });
      }

      }

    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  setTableOpeningTotalToPay(tableOpening: TableOpening, totalToPay: number){
    tableOpening.totalToPay = totalToPay;
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }
  setTableOpeningAddTotalToPay(tableOpening: TableOpening, totalToPay: number){
    console.log("cart total 4",  totalToPay);
    tableOpening.totalToPay += totalToPay;
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  askForWaiter(tableOpening: TableOpening){
    tableOpening.waiterNeeded = true;
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  getCurrentTableOpeningFireBase(tableOpening){
      return this.afs.doc<TableOpening>('tableOpenings/' + tableOpening.id).valueChanges();
  }
}
