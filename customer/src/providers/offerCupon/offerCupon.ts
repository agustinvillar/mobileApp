import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { BehaviorSubject, Subscription } from 'rxjs';
import { OfferCupon } from "../../models/offerCupon";
import { GeneralProvider } from '../API/general/general';
import { OfferCuponUser } from '../../models/offerCuponUser';
import { ERROR_INVALID_CODE_NOT_EXISTS, ERROR_USED_COUPON } from '../../providers/errors';

@Injectable()
export class OfferCuponProvider {
  private offerCuponsCollection: AngularFirestoreCollection<OfferCupon>;
  private subscriptions: Array<Subscription> = [];
  private activeCoupons: Array<OfferCupon>;
  public couponsSubject: BehaviorSubject<Array<OfferCupon>> = new BehaviorSubject<Array<OfferCupon>>([]);

  constructor(
    public afs: AngularFirestore, public generalProvider: GeneralProvider
  ) {
    this.offerCuponsCollection = this.afs.collection<OfferCupon>(
      'offerCupons',
      ref => ref.where('active', '==', true)
    );
  }

  init() {
    let sub = this.all().subscribe(async (coupons: OfferCupon[]) => {
      this.activeCoupons = coupons.filter(coupon => { return this.isActive(coupon) });
      this.couponsSubject.next(this.activeCoupons);
    });
    this.subscriptions.push(sub);
  }

  getCouponsSubject() {
    return this.couponsSubject;
  }

  all() {
    return this.offerCuponsCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as OfferCupon;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  getById(id: string) {
    return this.activeCoupons ? 
      this.activeCoupons.find(coupon => { return coupon.id === id; }) : 
      null;    
  }

  isActive(coupon: OfferCupon) {   
    let now = this.generalProvider.getCalculatedTime().format("YYYY-MM-DD"); 
    return coupon && 
      coupon.active &&
      coupon.quantity > coupon.used &&
      now >= coupon.startDate && 
      now <= coupon.validUntil;
  }

  isUserActive(userCoupon: OfferCuponUser): OfferCupon {   
    if (userCoupon.applied) return null;    
    const coupon = this.getById(userCoupon.couponId);
    return this.isActive(coupon) ? coupon : null;
  }

  getUserActiveCoupons(userCoupons: OfferCuponUser[]): OfferCupon[] {
    let activeCoupons: OfferCupon[] = [];
    if (userCoupons) {
      userCoupons.forEach(userCoupon => {
        let coupon = this.isUserActive(userCoupon);
        if (coupon) activeCoupons.push(coupon);
      });
    }
    return activeCoupons;
  }

  checkCoupon(code: string, userCoupons: OfferCuponUser[]) {
    try {
      if (!this.activeCoupons) return null;

      let validCupon = this.activeCoupons.find(
        coupon => coupon.code.toUpperCase() === code.toUpperCase()
      );
      if (!validCupon) { throw ERROR_INVALID_CODE_NOT_EXISTS; }

      if (userCoupons && 
        userCoupons.find(userCoupon => userCoupon.couponId === validCupon.id)
      ) {
        throw ERROR_USED_COUPON;
      }
      return validCupon;
    } catch (error) {
      throw error;
    }
  }

  ionViewDidLeave() {
    this.subscriptions.forEach(sub => { if(sub) sub.unsubscribe() });
  }
}
