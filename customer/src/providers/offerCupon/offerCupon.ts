import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { BehaviorSubject, Subscription } from 'rxjs';
import moment from 'moment';
import { GeneralProvider } from '../API/general/general';
import { LogProvider } from '../log/log';

import { ErrorLog } from '../../models/ErrorLog';
import { OfferCupon } from "../../models/offerCupon";
import { OfferCuponUser } from '../../models/offerCuponUser';
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { TakeAwayOpening } from '../../models/takeAwayOpening';

import { LogEvents, UpdateType } from '../../providers/enums';
import { ERROR_USED_COUPON, ERROR_INVALID_CODE_NOT_EXISTS, ERROR_WRONG_STORE_COUPON, ERROR_INVALID_CODE_TYPE } from '../errors';
import { API_URL } from '../constants';
import { AnalyticsProvider } from '../analytics/analytics';

@Injectable()
export class OfferCuponProvider {
  private offerCuponsCollection: AngularFirestoreCollection<OfferCupon>;
  private subscriptions: Array<Subscription> = [];
  private activeCoupons: Array<OfferCupon>;
  public couponsSubject: BehaviorSubject<Array<OfferCupon>> = new BehaviorSubject<Array<OfferCupon>>([]);

  constructor(
    public afs: AngularFirestore, public generalProvider: GeneralProvider, public http: HttpClient,
    public logProvider: LogProvider, private analyticsProvider: AnalyticsProvider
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
        return { id, ...data };
      });
    });
  }
  /**
   * Get coupons availables
   * @returns 
   */
  allActive() {
    return this.afs.collection<OfferCupon>('offerCupons', ref => ref.where('active', '==', true)
      .where('validUntil', '>=', moment().format('YYYY-MM-DD')))
      .snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as OfferCupon;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getById(id: string): OfferCupon {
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

  isGeneric(coupon: OfferCupon) {
    return coupon &&
      coupon.genericCoupon;
  }
  /**
   * get active coupons store 
   * @param store 
   */
  async getStoreCoupons(store: Store){
    let storeCoupons: OfferCupon[] = [];
    return new Promise((resolve, reject) => {
      this.allActive().subscribe(async (coupons: Array<OfferCupon>) => {
        storeCoupons = coupons.filter(coupon =>
          this.filterByStore(coupon.stores, store.id) ? coupon : false
        );
        resolve(storeCoupons);
      });
    })
  }
  /**
   * filter stores of coupons by id
   * @param stores 
   * @param id 
   * @returns 
   */
  filterByStore(stores, id) {
    return stores.filter(item => item.storeId == id ? item : false)[0];
  }
  async hasActiveCoupons(store: Store) {
    this.getStoreCoupons(store).then((coupons: OfferCupon[])=>{
      for (let i = 0; i < coupons.length; i++) {
        if (this.isActive(coupons[i]) && !this.isGeneric(coupons[i])) return true;
      }
    });
    return false;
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

  checkCoupon(code: string, userCoupons: OfferCuponUser[], storeId?: string, type?: string) {
    try {
      if (!this.activeCoupons) return null;
      let validCupon = this.activeCoupons.find(
        coupon => coupon.code.toUpperCase() === code.toUpperCase()
      );
      if (!validCupon) {
        throw ERROR_INVALID_CODE_NOT_EXISTS;
      }
      if (type && validCupon.type && !validCupon.type.includes(type))
        throw ERROR_INVALID_CODE_TYPE;
      if (userCoupons &&
        userCoupons.find(userCoupon => userCoupon.couponId === validCupon.id)
      ) {
        throw ERROR_USED_COUPON;
      }
      if (storeId) {
        let couponFound;
        if (this.isGeneric(validCupon)) {
          couponFound = true;
        } else {
          for (let i = 0; i < validCupon.stores.length; i++) {
            if (validCupon.stores[i].storeId === storeId) {
              couponFound = true;
              break;
            }
          }
        }
        if (!couponFound) throw ERROR_WRONG_STORE_COUPON;
      }
      return validCupon;
    } catch (error) {
      throw error;
    }
  }

  async transactionCouponUpdate(
    data: {
      coupon: OfferCupon,
      action: UpdateType.ADD | UpdateType.REMOVE,
      tableOpening?: TableOpening,
      takeAwayOpening?: TakeAwayOpening
    }
  ) {
    try {
      const userId = data.tableOpening ? data.tableOpening.userId : data.takeAwayOpening.orders[0].userId;
      const storeId = data.tableOpening ? data.tableOpening.storeId : data.takeAwayOpening.storeId;

      const token = await this.generalProvider.getJsonWebToken();
      const url = API_URL + '/api/Payments/Coupon';
      const options = {
        headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token)
      };
      const body = {
        couponId: data.coupon.id,
        storeId: storeId,
        tableOpeningId: data.tableOpening ? data.tableOpening.id : null,
        uid: userId,
        action: data.action === UpdateType.ADD ? 0 : 1
      };
      return this.http.post<any>(url, body, options).toPromise();

    } catch (e) {
      this.analyticsProvider.logEvent(LogEvents.ERROR_API_COUPON);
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
    this.subscriptions.forEach(sub => { if (sub) sub.unsubscribe() });
  }
}
