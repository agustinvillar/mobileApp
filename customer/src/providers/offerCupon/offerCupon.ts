import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { BehaviorSubject, Subscription } from 'rxjs';
import { OfferCupon } from "../../models/offerCupon";
import { GeneralProvider } from '../API/general/general';
import { OfferCuponUser } from '../../models/offerCuponUser';
import { TableOpening } from '../../models/tableOpening';
import { User } from '../../models/user';
import { Store } from '../../models/store';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { 
  ERROR_USED_COUPON, ERROR_INVALID_CODE_NOT_EXISTS, 
  ERROR_TABLE_WITH_COUPON, ERROR_OUT_OF_STOCK_COUPON 
} from '../errors';
import * as firebase from 'firebase/app';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { LogProvider } from '../log/log';
import { ErrorLog } from '../../models/ErrorLog';

@Injectable()
export class OfferCuponProvider {
  private offerCuponsCollection: AngularFirestoreCollection<OfferCupon>;
  private subscriptions: Array<Subscription> = [];
  private activeCoupons: Array<OfferCupon>;
  public couponsSubject: BehaviorSubject<Array<OfferCupon>> = new BehaviorSubject<Array<OfferCupon>>([]);

  constructor(
    public afs: AngularFirestore, public generalProvider: GeneralProvider, public logProvider: LogProvider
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

  async transactionCouponUpdate(
    data: { 
      coupon: OfferCupon, 
      action: 'add' | 'remove',
      tableOpening?: TableOpening, 
      takeAwayOpening?: TakeAwayOpening
    }
  ) {
    try {
      const userId = data.tableOpening ? data.tableOpening.userId : data.takeAwayOpening.orders[0].userId;
      const storeId = data.tableOpening ? data.tableOpening.storeId : data.takeAwayOpening.storeId;

      const docRefCoupon = this.afs.doc<OfferCupon>('offerCupons/' + data.coupon.id);  
      const docRefUser = this.afs.doc<User>('customers/' + userId);  
      let storeUpdates = [];

      return await firebase.firestore().runTransaction(async t => {      
        const couponDoc = await t.get(docRefCoupon.ref);
        let offerCoupon = couponDoc.data();
        
        const userDoc = await t.get(docRefUser.ref);
        let user = userDoc.data();
        
        let couponData;
        if (data.action === 'add') {
          if (offerCoupon.used >= offerCoupon.quantity) throw ERROR_OUT_OF_STOCK_COUPON;
          couponData = {
            coupon: data.coupon,
            used: offerCoupon.used + 1,
            applied: true,
            appliedDate: this.generalProvider.getCalculatedTime().format("YYYY-MM-DD HH:mm")
          };
        } else if (data.action === 'remove') {
          couponData = {
            coupon: null,
            used: offerCoupon.used - 1,
            applied: false,
            appliedDate: null
          };
        }

        //get stores to update
        for (let index = 0; index < offerCoupon.stores.length; index++) {
          const docRefStore = this.afs.doc<Store>('stores/' + offerCoupon.stores[index].storeId);         
          const doc = await t.get(docRefStore.ref);
          const store = doc.data();
          const storeCoupon = store.offerCupons.find(storeCoupon => {
            return storeCoupon.id === offerCoupon.id;
          });
          storeCoupon.used = couponData.used;
          if (offerCoupon.stores[index].storeId === storeId) { 
            data.action === 'add' ? storeCoupon.usedInStore++ : storeCoupon.usedInStore--;
          }
          storeUpdates.push({
            docRefStore: docRefStore,
            offerCupons: store.offerCupons
          });
        }
  
        // update table
        if (data.tableOpening) {          
          const docRefTableFamily = this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + data.tableOpening.tableFamilyId);  
          const tableDoc = await t.get(docRefTableFamily.ref);
          let tableFamily = tableDoc.data();
          
          if (data.action === 'add' && tableFamily.offerCupon) throw ERROR_TABLE_WITH_COUPON;
  
          tableFamily.tableOpenings.find(table => table.id === data.tableOpening.id).offerCupon = couponData.coupon;
          await t.update(docRefTableFamily.ref, { 
            offerCupon: couponData.coupon, 
            tableOpenings: tableFamily.tableOpenings 
          });
        }
  
        // update offerCoupon
        await t.update(docRefCoupon.ref, { used: couponData.used });

        //update stores
        for (let index = 0; index < storeUpdates.length; index++) {
          await t.update(storeUpdates[index].docRefStore.ref, {
            offerCupons: storeUpdates[index].offerCupons
          });
        }
  
        // update user
        let userCoupon = user.offerCupons.find(userCoupon => userCoupon.couponId === data.coupon.id);
        userCoupon.applied = couponData.applied;
        userCoupon.appliedDate = couponData.appliedDate;
        await t.update(docRefUser.ref, { offerCupons: user.offerCupons });
        return user;
      });
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: e.toString(),
        page: "offerCuponProvider",
        function: "transactionCouponUpdate CPT23",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error)
      throw e;
    }
  }

  ionViewDidLeave() {
    this.subscriptions.forEach(sub => { if(sub) sub.unsubscribe() });
  }
}
