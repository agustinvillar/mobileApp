import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { Store } from '../../models/store';
import moment from 'moment';
import { User } from '../../models/user';
import * as Enums from '../enums';
import { ApiStoreProvider } from '../API/apiStoreProvider';
import { SRIntegrationProvider } from '../SRIntegration/SRIntegration';
import { Cart } from '../../models/cart';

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
    //this.srIntegrationProvider.sendTaOrdersToSoftRestaurant(store, takeAwayOpening,time);
    let data = JSON.parse(JSON.stringify(takeAwayOpening));
    return this.afs.collection<TakeAwayOpening>('takeAwayOpenings').add(data)
      .then(docRef => {
        let now = moment(time, 'YYYY-MM-DD HH:mm');
        let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
        takeAwayOpening.createdAt = createdAt;
        data = JSON.parse(JSON.stringify(takeAwayOpening));
        this.afs.collection('takeAwayOpenings').doc(docRef.id).update(data);
        return docRef;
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
  addOrderToTakeAwayOpening(cart: Cart, takeAwayOpening: TakeAwayOpening, guestComment: string) {
    takeAwayOpening.orders.push({
      userId: this.userId,
      address: 'Null',
      guestComment: guestComment,
      items: cart.items,
      orderType: Enums.orderType.TakeAway,
      store: {
        id: cart.store.id,
        name: cart.store.name,
        logoImage:cart.store.logoImage
      }
    });
    // let today = moment(moment.now());
    // let minTime = moment(today, "YYYY-MM-DD HH:mm");
    // this.srIntegrationProvider.sendTaOrdersToSoftRestaurant(stores[i], takeAwayOpening, minTime);

    return takeAwayOpening;
    // let data = JSON.parse(JSON.stringify(takeAwayOpening));
    // return this.afs.doc('takeAwayOpenings/' + takeAwayOpening.id).update(data);
  }

  setTakeAwayOpeningTotalToPay(takeAwayOpening: TakeAwayOpening, totalToPay: number) {
    takeAwayOpening.totalToPay = totalToPay;
    let data = JSON.parse(JSON.stringify(takeAwayOpening));
    return this.afs.doc('takeAwayOpenings/' + takeAwayOpening.id).update(data);
  }

  generateId() {
    return this.afs.createId();
  }

  calculateTotalToPay(TakeAway: TakeAwayOpening, promotionalCode, ) {
    let totalToPay = 0;
    for (let i = 0; i < TakeAway.orders[0].items.length; i++) {
      totalToPay = totalToPay + TakeAway.orders[0].items[i].total;
    }
    if (TakeAway.extras) {
      for (let extra of TakeAway.extras) {
        totalToPay += Number(extra.price);
      }
    }
    if (promotionalCode) {
      let discountAmmount;
      if (promotionalCode.discountNumber != 0) {
        discountAmmount = promotionalCode.discountNumber;
        totalToPay = totalToPay - promotionalCode.discountNumber;
      }
      if (promotionalCode.discountPercent != 0) {
        discountAmmount = ((totalToPay * promotionalCode.discountPercent) / 100);
        totalToPay = totalToPay - discountAmmount;
      }
      if (totalToPay < 0) {
        totalToPay = 0;
      }
    }
    TakeAway.totalToPay = totalToPay;
    return totalToPay;
  }

}
