import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import moment from 'moment';

import * as Enums from '../enums';
import { Cart } from '../../models/cart';
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import { CommonCodeProvider } from '../commonCode/commonCode';
import { DeliveryOpening } from '../../models/deliveryOpening';

@Injectable()
export class TakeAwayOpeningProvider {
  private userId: string;
  private takeAwayOpeningCollection: AngularFirestoreCollection<TakeAwayOpening>;

  constructor(private afs: AngularFirestore, private commonCodeProvider: CommonCodeProvider) { }

  init(userId) {
    this.userId = userId;
    this.takeAwayOpeningCollection = this.afs.collection<TakeAwayOpening>('takeAwayOpenings',
      ref => ref.where('userId', '==', this.userId));
  }

  destroy() {
    this.userId = "";
    this.takeAwayOpeningCollection = null;
  }

  async registerTakeAwayOpening(takeAwayOpening: TakeAwayOpening | DeliveryOpening, time) {            
    const docRef = await this.afs.collection<TakeAwayOpening>('takeAwayOpenings').add(
      this.commonCodeProvider.cloneObject(takeAwayOpening)
    );
    const now = moment(time, 'YYYY-MM-DD HH:mm');
    takeAwayOpening.id = docRef.id;
    takeAwayOpening.createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");

    await this.afs.collection('takeAwayOpenings').doc(docRef.id).update(
      this.commonCodeProvider.cloneObject(takeAwayOpening)
    );
    return docRef;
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

  generateId() {
    return this.afs.createId();
  }

  calculateTotalToPay(takeAway: TakeAwayOpening) {
    let totalToPay = 0;
    for (const item of takeAway.orders[0].items) {
      totalToPay += item.total;
    }

    if (takeAway.extras) {
      for (const extra of takeAway.extras) {
        totalToPay += Number(extra.price);
      }
    }
    takeAway.subTotal = totalToPay;

    const couponData = this.getCouponData(takeAway, totalToPay);
    takeAway.paySurcharge = couponData.paySurcharge;
    takeAway.discountAmmount = couponData.discountAmount;

    takeAway.totalToPay = totalToPay - takeAway.discountAmmount;
  }

  getCouponData(takeAway: TakeAwayOpening, totalToPay: number) {
    let [ discountAmount, paySurcharge ] = [ 0, true ];

    if (takeAway.offerCupon) {
      if (this.commonCodeProvider.isValidPercentage(takeAway.offerCupon.discountPercent)) {
        discountAmount = totalToPay * takeAway.offerCupon.discountPercent / 100;
      } else if (takeAway.offerCupon.discountNumber) {
        discountAmount = Math.min(takeAway.offerCupon.discountNumber, totalToPay);        
      }
      //Si aplica tocar el recargo.
      paySurcharge = (totalToPay - discountAmount) > 0;
    }
    return { discountAmount, paySurcharge  }
  }

}
