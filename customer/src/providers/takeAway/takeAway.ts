import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { Table } from "../../models/table";
import { Store } from '../../models/store';
import { CartStore } from '../../models/cart-store';
import { StoreProvider } from "../store/store";
import { Observable } from "rxjs/Observable";
import moment from 'moment';

@Injectable()
export class TakeAwayOpeningProvider {
  private userId: string;
  private storeId: string;
  private takeAwayOpeningCollection: AngularFirestoreCollection<TakeAwayOpening>;


  constructor(public afs: AngularFirestore,public storeProvider: StoreProvider) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;
    this.takeAwayOpeningCollection = this.afs.collection<TakeAwayOpening>('takeAwayOpenings',
      ref => ref.where('userId', '==', this.userId));
  }
  destroy(){
    this.userId = "";
    this.takeAwayOpeningCollection = null;
  }

  getUserId(){
    return this.userId;
  }

  // setCurrentTableOpening(tableOpening: TableOpening){
  //   this.currentTableOpening = tableOpening;
  // }

// //TODO: ESTO HAY QUE CORREGIRLO URGENTE. HAY QUE NOTIFICAR A LA APP ADMIN Y MANDARLE EL NUMERO DE MESA A ABRIR!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
//   setTableinUse(store: Store, tableNumber: number){
//   console.log("voy a ocupar mesa ", store, tableNumber);
//     store.tables[tableNumber-1].isBusy = true;
//     this.afs.doc('stores/' + store.id).update(store).
//       then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
//   }
//
//   getCurrentTableOpening(){
//     return this.currentTableOpening;
//   }
//
//   setTableFree(store: Store, tableNumber: number){
//     console.log("Liberar mesa ", store, tableNumber);
//     store.tables[tableNumber-1].isBusy = false;
//     this.afs.doc('stores/' + store.id).update(store).
//       then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
//   }

  //create new booking
  registerTakeAwayOpening(store: Store, takeAwayOpening: TakeAwayOpening) {
    let data = JSON.parse(JSON.stringify(takeAwayOpening));
    console.log("creo el opening ", takeAwayOpening);

     return this.afs.collection<TakeAwayOpening>('takeAwayOpenings').add(data)
    .then(docRef => {
    console.log("Document written with ID: ", docRef.id);
    let now = moment();
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    takeAwayOpening.createdAt = createdAt;
    takeAwayOpening.id = docRef.id;
    data = JSON.parse(JSON.stringify(takeAwayOpening));
    this.afs.doc('takeAwayOpenings/' + docRef.id).update(data);
    });

    // return takeAwayOpening;
  }

  allTheOpenings(){
    return this.takeAwayOpeningCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as TakeAwayOpening;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  // create new order
  addOrderToTakeAwayOpening(stores: Array<CartStore>, takeAwayOpening: TakeAwayOpening) {
    for (let i in stores) {
      if (stores[i] && stores[i].items && stores[i].items.length) {
        takeAwayOpening.orders.push({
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
    return takeAwayOpening;
    // let data = JSON.parse(JSON.stringify(takeAwayOpening));
    // return this.afs.doc('takeAwayOpenings/' + takeAwayOpening.id).update(data);
  }

  setTakeAwayOpeningTotalToPay(takeAwayOpening: TakeAwayOpening, totalToPay: number){
    takeAwayOpening.totalToPay = totalToPay;
    let data = JSON.parse(JSON.stringify(takeAwayOpening));
    return this.afs.doc('takeAwayOpenings/' + takeAwayOpening.id).update(data);
  }

}
