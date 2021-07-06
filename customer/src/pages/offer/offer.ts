import { Component } from '@angular/core';
import { MenuController, NavController, NavParams, Platform, ViewController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { OfferCupon } from "../../models/offerCupon";
import { User } from "../../models/user";
import { couponType } from '../../providers/enums';
import { ERROR_WRONG_STORE_COUPON } from '../../providers/errors';
import { LoadingProvider } from '../../providers/loading/loading';
import { OfferCuponProvider } from "../../providers/offerCupon/offerCupon";
import { SwalProvider } from '../../providers/swal/swal';
import { UserProvider } from "../../providers/user/user";
import { AddCouponPage } from '../addCoupon/addCoupon';
import { HelpPage } from '../help/help';

@Component({
  selector: 'page-offer',
  templateUrl: 'offer.html'
})

export class OfferPage {
  user: User;
  storesCoupons: Array<OfferCupon> = [];
  userCoupons: Array<OfferCupon> = [];
  fromCheckout: boolean = false;
  fromTA: boolean = false;
  storeId: string;
  private subscriptions: Array<Subscription> = [];

  constructor(
    public userProvider: UserProvider, private swalProvider: SwalProvider, public platform: Platform,
    public offerCuponProvider: OfferCuponProvider, public viewCtrl: ViewController, public navParams: NavParams,
    public menuCtrl: MenuController, public nav: NavController, public loadingProvider: LoadingProvider
  ) {    
    this.menuCtrl.enable(false);
  }

  async ionViewWillEnter() {
    this.fromCheckout = this.navParams.get('fromCheckout');
    this.fromTA = this.navParams.get('fromTA');
    this.storeId = this.navParams.get('storeId');
    
    let sub = this.offerCuponProvider.getCouponsSubject().subscribe(coupons => { 
      this.loadingProvider.present();
      this.storesCoupons = coupons;
      this.user = this.userProvider.getCurrentUser();
      this.userCoupons = this.offerCuponProvider.getUserActiveCoupons(this.user.offerCupons);
      this.loadingProvider.dismiss();
    });
    this.subscriptions.push(sub);

    this.platform.registerBackButtonAction(() => {
      this.dismiss();
    });
    if(this.fromTA){
     this.userCoupons = this.userCoupons.filter((oc=>{return oc.type && oc.type.includes(couponType.TAKEAWAY)}));
    }
    else{
     this.userCoupons = this.userCoupons.filter((oc=>{return oc.type &&  oc.type.includes(couponType.TABLE)}));
    }
  }
  

  couponInfo(coupon: OfferCupon) {
    this.swalProvider.showCouponDescription(coupon);
  }

  // apply and hide modal
  selectCoupon(coupon: OfferCupon) {
    if (this.fromCheckout) {
      for (let index = 0; index < coupon.stores.length; index++) {
        if (coupon.stores[index].storeId === this.storeId) {
          return this.viewCtrl.dismiss(coupon);
        }
      }
      return this.swalProvider.showInfo(ERROR_WRONG_STORE_COUPON, 'error');
    }
  }

  addCoupon() {
    this.nav.push(AddCouponPage, {type: this.fromTA ? couponType.TAKEAWAY : couponType.TABLE});
  }

  goToFAQ() {
    this.nav.push(HelpPage);
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  ionViewDidLeave() {
    this.subscriptions.forEach(sub => { if(sub) sub.unsubscribe() });
  }
}
