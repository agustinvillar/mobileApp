import { Component } from '@angular/core';
import { ViewController, NavParams, MenuController, Platform, NavController } from 'ionic-angular';
import { User } from "../../models/user";
import { OfferCupon } from "../../models/offerCupon";
import { UserProvider } from "../../providers/user/user";
import { OfferCuponProvider } from "../../providers/offerCupon/offerCupon";
import { SwalProvider } from '../../providers/swal/swal';
import { HelpPage } from '../help/help';
import { AddCouponPage } from '../addCoupon/addCoupon';
import { Subscription } from 'rxjs';
import { LandingPage } from '../landing/landing';


@Component({
  selector: 'page-offer',
  templateUrl: 'offer.html'
})

export class OfferPage {
  user: User;
  offerCupons: Array<OfferCupon>;
  userCupons: Array<OfferCupon>;
  fromCheckout: boolean = false;
  selectedCupon: OfferCupon;
  subscription: Subscription;

  constructor(
    public userProvider: UserProvider, private swalProvider: SwalProvider, public platform: Platform,
    public offerCuponProvider: OfferCuponProvider, public viewCtrl: ViewController, public navParams: NavParams,
    public menuCtrl: MenuController, public nav: NavController
  ) {
    this.subscription = offerCuponProvider.all().subscribe(offerCupons => this.offerCupons = offerCupons);
    this.menuCtrl.enable(false);
  }

  ionViewWillEnter() {
    this.user = this.userProvider.getCurrentUser();
    this.userCupons = this.user.offerCupons;
    if (this.userCupons) {
      this.userCupons = this.user.offerCupons.filter(e => e.active);
    }
    this.fromCheckout = this.navParams.get('fromCheckout');
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      } else {
        this.nav.setRoot(LandingPage)
      }
    });
  }
  ionViewWillLeave() {
    if (this.subscription) this.subscription.unsubscribe();
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  cuponInfo(cupon: OfferCupon) {
    this.swalProvider.showCouponDescription(cupon);
  }

  // apply and hide modal
  selectCupon(cupon: OfferCupon) {
    if (this.fromCheckout) {
      this.selectedCupon = cupon;
      this.viewCtrl.dismiss(cupon);
    }
  }

  deleteCupon(cupon: OfferCupon) {
    cupon.active = false;
    this.userProvider.updateOfferCupons(this.user);
  }

  addCupon() {
    this.nav.push(AddCouponPage);
  }

  goToFAQ() {
    this.nav.push(HelpPage);
  }
}
