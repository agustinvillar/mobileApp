import { Component } from '@angular/core';
import {
    ViewController,
    NavParams,
    MenuController,
    Platform,
    NavController,
    ModalController,
} from 'ionic-angular';
import { User } from '../../models/user';
import { OfferCupon } from '../../models/offerCupon';
import { UserProvider } from '../../providers/user/user';
import { OfferCuponProvider } from '../../providers/offerCupon/offerCupon';
import { SwalProvider } from '../../providers/swal/swal';
import { HelpPage } from '../help/help';
import { AddCouponPage } from '../addCoupon/addCoupon';
import { Subscription } from 'rxjs';
import { LoadingProvider } from '../../providers/loading/loading';
import { ERROR_WRONG_STORE_COUPON } from '../../providers/errors';
import { couponType, LogEvents, Views } from '../../providers/enums';
import { OfferCuponUser } from '../../models/offerCuponUser';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { SUCCESS_DISCOUNT } from '../../providers/messages';

@Component({
    selector: 'page-offer',
    templateUrl: 'offer.html',
})
export class OfferPage {
    user: User;
    storesCoupons: Array<OfferCupon> = [];
    userCoupons: Array<OfferCupon> = [];
    fromCheckout: boolean = false;
    fromTA: boolean = false;
    storeId: string;
    private subscriptions: Array<Subscription> = [];
    public menuToogle: boolean = false;
    constructor(
        public userProvider: UserProvider,
        private swalProvider: SwalProvider,
        public platform: Platform,
        public offerCuponProvider: OfferCuponProvider,
        public viewCtrl: ViewController,
        public navParams: NavParams,
        public menuCtrl: MenuController,
        public nav: NavController,
        public loadingProvider: LoadingProvider,
        public modalCtrl: ModalController,
        public analyticsProvider: AnalyticsProvider
    ) {
        this.analyticsProvider.trackPage(Views.COUPON);
        if (this.navParams.get('menuToogle')) {
            this.menuToogle = true;
        }
    }
    async ionViewWillEnter() {
        this.fromCheckout = this.navParams.get('fromCheckout');
        this.fromTA = this.navParams.get('fromTA');
        this.storeId = this.navParams.get('storeId');
        this.platform.registerBackButtonAction(() => {
            this.dismiss();
        });
        this.getCoupons();
    }

    async getCoupons() {
        const couponsSub = this.offerCuponProvider
            .getCouponsSubject()
            .subscribe((coupons) => {
                this.loadingProvider.present();
                this.storesCoupons = coupons;
                this.user = this.userProvider.getCurrentUser();
                this.userCoupons = this.offerCuponProvider.getUserActiveCoupons(
                    this.user.offerCupons
                );
                this.loadingProvider.dismiss();
            });
        this.subscriptions.push(couponsSub);
        this.userCoupons = this.fromTA ?
            this.userCoupons.filter((coupon) => {
                return coupon.type && coupon.type.includes(couponType.TAKEAWAY);
            }) :
            this.userCoupons.filter((coupon) => {
                return coupon.type && coupon.type.includes(couponType.TABLE);
            });
    }


    couponInfo(coupon: OfferCupon) {
        this.swalProvider.showCouponDescription(coupon);
    }
    // apply and hide modal
    async selectCoupon(coupon: OfferCupon) {
        if (this.fromCheckout) {
            if (this.offerCuponProvider.isGeneric(coupon)) {
                this.viewCtrl.dismiss(coupon);
                this.analyticsProvider.logEvent(this.fromTA ? LogEvents.SELECT_COUPON_TA : LogEvents.SELECT_COUPON);

                return this.swalProvider.showInfo(
                    SUCCESS_DISCOUNT,
                    'success',
                    2000,
                    false
                );
            }
            for (let index = 0; index < coupon.stores.length; index++) {
                if (coupon.stores[index].storeId === this.storeId) {
                    this.viewCtrl.dismiss(coupon);
                    this.analyticsProvider.logEvent(this.fromTA ? LogEvents.SELECT_COUPON_TA : LogEvents.SELECT_COUPON);
                    return this.swalProvider.showInfo(
                        SUCCESS_DISCOUNT,
                        'success',
                        2000,
                        false
                    );
                }
            }
            return this.swalProvider.showInfo(ERROR_WRONG_STORE_COUPON, 'error');
        } else {
            this.getCoupons();
            return this.swalProvider.showInfo(
                SUCCESS_DISCOUNT,
                'success',
                2000,
                false
            );
        }

    }
    addCoupon() {

        this.analyticsProvider.logEvent(this.fromTA ? LogEvents.ADD_COUPON_TA : LogEvents.ADD_COUPON);
    
        const modal = this.modalCtrl.create(AddCouponPage, {
            type: this.fromTA ? couponType.TAKEAWAY : couponType.TABLE,
            menuToogle: this.menuToogle
        });
        modal.onDidDismiss((userCoupon: OfferCuponUser) => {
            if (!userCoupon) return;
            this.analyticsProvider.logEvent(LogEvents.ADD_COUPON);
            const coupon: OfferCupon = this.offerCuponProvider.isUserActive(userCoupon);

            if (coupon){
                this.analyticsProvider.logEvent(this.fromTA ? LogEvents.SUCCESS_COUPON_TA : LogEvents.SUCCESS_COUPON);
                this.selectCoupon(coupon);
            } 
        });
        modal.present();
    }
    goToFAQ() {
        this.nav.push(HelpPage);
    }
    dismiss() {
        this.viewCtrl.dismiss();
    }
    ionViewDidLeave() {
        this.subscriptions.forEach((sub) => {
            if (sub) sub.unsubscribe();
        });
        if (this.menuToogle) {
            this.menuCtrl.enable(true);
        }
    }
}