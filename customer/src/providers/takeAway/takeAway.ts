import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { Store } from '../../models/store';
import { CartStore } from '../../models/cart-store';
import moment from 'moment';
import { User } from '../../models/user';
import * as Enums from '../enums';
import { ApiStoreProvider } from '../API/apiStoreProvider';
import { SRIntegrationProvider } from '../SRIntegration/SRIntegration';

@Injectable()
export class TakeAwayOpeningProvider {
  private userId: string;
  private storeId: string;
  private user: User;
  private takeAwayOpeningCollection: AngularFirestoreCollection<TakeAwayOpening>;


  constructor(public afs: AngularFirestore, public apiStoreProvider: ApiStoreProvider, public srIntegrationProvider: SRIntegrationProvider) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;
    this.takeAwayOpeningCollection = this.afs.collection<TakeAwayOpening>('takeAwayOpenings',
      ref => ref.where('userId', '==', this.userId));
  }
  destroy() {
    this.userId = "";
    this.takeAwayOpeningCollection = null;
  }

  getUserId() {
    return this.userId;
  }

  //create new booking
  registerTakeAwayOpening(store: Store, takeAwayOpening: TakeAwayOpening, time) {
    console.log("Entra por el register");
    //this.srIntegrationProvider.sendTaOrdersToSoftRestaurant(store, takeAwayOpening,time);
    let data = JSON.parse(JSON.stringify(takeAwayOpening));
    return this.afs.collection<TakeAwayOpening>('takeAwayOpenings').add(data)
      .then(docRef => {
          let now = moment(time, 'YYYY-MM-DD HH:mm');
          let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
          takeAwayOpening.createdAt = createdAt;
          takeAwayOpening.id = docRef.id;
          data = JSON.parse(JSON.stringify(takeAwayOpening));
          this.afs.doc('takeAwayOpenings/' + docRef.id).update(data);
        });
    // return takeAwayOpening;
  }

  allTheOpenings() {
    return this.takeAwayOpeningCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as TakeAwayOpening;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  // create new order
  addOrderToTakeAwayOpening(stores: Array<CartStore>, takeAwayOpening: TakeAwayOpening, guestComment: string) {
    for (let i in stores) {
      if (stores[i] && stores[i].items && stores[i].items.length) {
        takeAwayOpening.orders.push({
          userId: this.userId,
          address: 'Null',
          items: stores[i].items,
          orderType: Enums.orderType.TakeAway,
          store: {
            id: stores[i].id,
            name: stores[i].name
          }
        });
      }
      let today = moment(moment.now());
      let minTime = moment(today, "YYYY-MM-DD HH:mm");
     // this.srIntegrationProvider.sendTaOrdersToSoftRestaurant(stores[i], takeAwayOpening, minTime);
    }
    
    return takeAwayOpening;
    // let data = JSON.parse(JSON.stringify(takeAwayOpening));
    // return this.afs.doc('takeAwayOpenings/' + takeAwayOpening.id).update(data);
  }

  setTakeAwayOpeningTotalToPay(takeAwayOpening: TakeAwayOpening, totalToPay: number) {
    takeAwayOpening.totalToPay = totalToPay;
    let data = JSON.parse(JSON.stringify(takeAwayOpening));
    return this.afs.doc('takeAwayOpenings/' + takeAwayOpening.id).update(data);
  }

}
