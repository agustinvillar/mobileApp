import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, Platform } from 'ionic-angular';
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { LandingPage } from '../landing/landing';
import { SelectBookingPage } from '../selectBooking/selectBooking';
import { SwalProvider } from '../../providers/swal/swal';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { ApprateProvider } from '../../providers/apprate/apprate';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';



@Component({
  selector: 'page-bookingCreationLanding',
  templateUrl: 'bookingCreationLanding.html'
})
export class BookingCreationLandingPage {
  cart: Cart;
  isEditing = false;
  address: any;
  store: any;
  tableNumber: any;
  user: User;

  constructor(public nav: NavController, public alertController: AlertController, public navParams: NavParams,
    public cartProvider: CartProvider, public platform: Platform, private swalProvider: SwalProvider,
    public commonCodeProvider: CommonCodeProvider, public analyitcsProvider: AnalyticsProvider,
    private appRateProvider: ApprateProvider, private userProvider: UserProvider) {
    this.user = this.userProvider.getCurrentUser();
    this.cart = this.cartProvider.get();
    this.isEditing = true;
    this.store = this.navParams.get('store');
    if(!this.user.didPromptRate){
      this.appRateProvider.promptRate();
    }
    this.analyitcsProvider.trackPage('BookingCreatioLandingPage');
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      } else {
        this.nav.setRoot(LandingPage)
      }
    })
  }

  async homePage() {
    if (this.cart.total > 0) {
      const swal = await this.swalProvider.showClearCart();
      if (swal.value) {
        this.cartProvider.emptyCart();
        this.nav.setRoot(LandingPage);
      }
    } else {
      this.nav.setRoot(LandingPage);
    }
  }

  viewBookings() {
    this.nav.setRoot(SelectBookingPage);
  }

 
}
