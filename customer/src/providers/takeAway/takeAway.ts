import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import moment from 'moment';
import * as Enums from '../enums';
import { Cart } from '../../models/cart';

@Injectable()
export class TakeAwayOpeningProvider {
  private userId: string;
  private takeAwayOpeningCollection: AngularFirestoreCollection<TakeAwayOpening>;

  constructor(public afs: AngularFirestore) { }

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

  registerTakeAwayOpening(takeAwayOpening: TakeAwayOpening, time) {        
    let data = JSON.parse(JSON.stringify(takeAwayOpening));
    return this.afs.collection<TakeAwayOpening>('takeAwayOpenings').add(data)
      .then(docRef => {
        let now = moment(time, 'YYYY-MM-DD HH:mm');
        let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
        takeAwayOpening.id = docRef.id;
        takeAwayOpening.createdAt = createdAt;
        data = JSON.parse(JSON.stringify(takeAwayOpening));
        this.afs.collection('takeAwayOpenings').doc(docRef.id).update(data);
        return docRef;
      });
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
        logoImage: cart.store.logoImage
      },
      extras: takeAwayOpening.extras
    });
    return takeAwayOpening;
  }

  setTakeAwayOpeningTotalToPay(takeAwayOpening: TakeAwayOpening, totalToPay: number) {
    takeAwayOpening.totalToPay = totalToPay;
    let data = JSON.parse(JSON.stringify(takeAwayOpening));
    return this.afs.doc('takeAwayOpenings/' + takeAwayOpening.id).update(data);
  }

  generateId() {
    return this.afs.createId();
  }


  calculateTotalToPay(takeAway: TakeAwayOpening, surcharge: number) {
    let totalToPay = 0;
    for (let i = 0; i < takeAway.orders[0].items.length; i++) {
      totalToPay = totalToPay + takeAway.orders[0].items[i].total;
    }
    if (takeAway.extras) {
      for (let extra of takeAway.extras) {
        totalToPay += Number(extra.price);
      }
    }
    takeAway.subTotal = totalToPay;

    if (takeAway.offerCupon) {
      if (takeAway.offerCupon.discountNumber) {

        //Si aplica tocar el recargo.
        const discountAmountSurcharge = Math.min(takeAway.offerCupon.discountNumber, totalToPay + surcharge);
        takeAway.paySurcharge = (totalToPay - discountAmountSurcharge) > 0;

        takeAway.discountAmmount = Math.min(takeAway.offerCupon.discountNumber, totalToPay);
      } else if (takeAway.offerCupon.discountPercent && takeAway.offerCupon.discountPercent > 0 && takeAway.offerCupon.discountPercent < 100) {
        takeAway.discountAmmount = totalToPay * takeAway.offerCupon.discountPercent / 100;
      }
      totalToPay = totalToPay - takeAway.discountAmmount;
    } else {
      takeAway.paySurcharge = true;
      takeAway.discountAmmount = 0;
    }
    takeAway.totalToPay = totalToPay;
  }
   /**
   * Get total items 
   * @param takeAway 
   * @returns 
   */
    getTotalItems(takeAway: TakeAwayOpening) {
      let totalToPay = 0;
      for (let i = 0; i< takeAway.orders[0].items.length; i++) {
        totalToPay = totalToPay + takeAway.orders[0].items[i].total;
      }
      if (takeAway.extras) {
        for (let extra of takeAway.extras) {
          totalToPay += Number(extra.price);
        }
      }
      return totalToPay;
    }

}
