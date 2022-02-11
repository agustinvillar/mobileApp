import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TakeAwayOpening } from "../../models/takeAwayOpening";
import moment from 'moment';
import * as Enums from '../enums';
import { Cart } from '../../models/cart';
import { CommonCodeProvider } from '../commonCode/commonCode';

@Injectable()
export class TakeAwayOpeningProvider {
  private userId: string;
  private takeAwayOpeningCollection: AngularFirestoreCollection<TakeAwayOpening>;

  constructor(public afs: AngularFirestore,  public commonCodeProvider: CommonCodeProvider) { }

  /**
   * initi provider
   * @param userId 
   */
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
  
  /**
   * register take awaig
   * @param takeAwayOpening 
   * @param time 
   * @returns 
   */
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

  /**
   * create new order
   * @param cart 
   * @param takeAwayOpening 
   * @param guestComment 
   * @returns 
   */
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
  /**
   * Calculate total pay order
   * @param takeAway 
   * @param surcharge 
   */
  calculateTotalToPay(takeAway: TakeAwayOpening, surcharge: number) {
    let totalToPay: number = this.getTotalItems(takeAway);
    takeAway.subTotal = totalToPay;
    if (takeAway.offerCupon || takeAway.discountByCreditAmount) {
      takeAway.discountAmmount = this.getDiscountByCoupon(takeAway, surcharge) + this.getDiscountByCredit(takeAway);
      totalToPay = totalToPay -  takeAway.discountAmmount;
    } else {
      takeAway.paySurcharge = true;
      takeAway.discountAmmount = 0;
    }

    totalToPay += this.getTip(takeAway, totalToPay);

    takeAway.totalToPay = totalToPay > 0 ? totalToPay: 0;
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
  /**
   * get total discounts by coupon
   * @param takeAway 
   * @param surcharge 
   * @returns 
   */
  getDiscountByCoupon(takeAway: TakeAwayOpening, surcharge: number) {
    let totalToPay: number = this.getTotalItems(takeAway);
    var totalDiscount = 0;
    if (takeAway.offerCupon || takeAway.credit) {
      if (takeAway.offerCupon) {
        if (takeAway.offerCupon.discountNumber) {
          const discountAmountSurcharge = Math.min(takeAway.offerCupon.discountNumber, totalToPay + surcharge);
          takeAway.paySurcharge = (totalToPay - discountAmountSurcharge) > 0;
          totalDiscount += Math.min(takeAway.offerCupon.discountNumber, totalToPay);
        } else if (takeAway.offerCupon.discountPercent && takeAway.offerCupon.discountPercent > 0 && takeAway.offerCupon.discountPercent< 100) {
          totalDiscount += totalToPay * takeAway.offerCupon.discountPercent / 100;
        }
      }
    }
    takeAway.discountByCouponAmount=totalDiscount;
    return totalDiscount;
  }
  /**
   * get Total discount by credit
   * @param takeAway 
   * @param surcharge 
   * @returns 
   */
  getDiscountByCredit(takeAway: TakeAwayOpening) {
    if (takeAway.discountByCreditAmount) {
      return takeAway.discountByCreditAmount;
    }
    return 0;
  }
  /**
   * Get tip amount
   * @param takeAway 
   * @param totalToPay 
   * @returns 
   */
   getTip(takeAway: TakeAwayOpening, totalToPay: number): number {
    takeAway.propina = 0;
    if (takeAway.tipAmount) {
        takeAway.propina = this.commonCodeProvider.roundNumberTwoDecimals(Number(takeAway.tipAmount));
    } else if (this.commonCodeProvider.isValidPercentage(takeAway.tipPercentage)) {
        takeAway.propina = this.commonCodeProvider.roundNumberTwoDecimals(totalToPay * takeAway.tipPercentage / 100);
    }
    return takeAway.propina;
}
}
