import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, Platform } from 'ionic-angular';
import { CategoriesPage } from "../categories/categories";
import { CloseTablePage } from "../closeTable/closeTable";
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { DocumentReference } from '@firebase/firestore-types';
import { LandingPage } from '../landing/landing';
import { SelectBookingPage } from '../selectBooking/selectBooking';
import { SwalProvider } from '../../providers/swal/swal';
import Swal from 'sweetalert2'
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
  bookingRef: DocumentReference;
  user: User;

  constructor(public nav: NavController, public alertController: AlertController, public navParams: NavParams,
    public cartProvider: CartProvider, public platform: Platform, private swalProvider: SwalProvider,
    public commonCodeProvider: CommonCodeProvider, private analyitcsProvider: AnalyticsProvider,
    private appRateProvider: ApprateProvider, private userProvider: UserProvider) {
    this.user = this.userProvider.getCurrentUser();
    this.cart = this.cartProvider.get();
    this.isEditing = true;
    this.store = this.navParams.get('store');
    this.bookingRef = this.navParams.get('bookingRef');
    if(!this.user.didPromptRate){
      this.appRateProvider.promptRate();
      this.userProvider.updateRatingPrompt();
    }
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

  homePage() {
    if (this.cart.total > 0) {
      this.swalProvider.showClearCart();

      let btn = document.getElementById("btnTakeAwayConfirm");
      btn.addEventListener("click", () => {
        this.commonCodeProvider.setTimeOut(function() { Swal.close(); }, 300);
        this.cartProvider.emptyCart();
        this.nav.setRoot(LandingPage);
      });
      let btn2 = document.getElementById("btnTakeAwayDismiss");
      btn2.addEventListener("click", () => {
        this.commonCodeProvider.setTimeOut(function() { Swal.close(); }, 300);
      });
    }
    else {
      this.nav.setRoot(LandingPage);
    }
  }

  viewBookings() {
    this.nav.setRoot(SelectBookingPage);
  }

  editOrder() {
    this.analyitcsProvider.logButtonClicked('bookingStepPreOrder', 'BOOKING_CREATION_LANDING');
    this.nav.push(CategoriesPage, { store: this.store, isTakeAway: true, isBooking: true, bookingRef: this.bookingRef });
  }

  closeTable() {
    let alert = this.alertController.create({
      title: 'Cierre de Mesa',
      subTitle: '¿Seguro de cerrar tu mesa?',
      buttons: [
        {
          text: 'Cancelar',
          handler: data => {
          }
        },
        {
          text: 'Cerrar',
          handler: data => {
            this.cartProvider.emptyCart();
            this.nav.setRoot(CloseTablePage);
          }
        }
      ]
    });

    alert.present();
  }
}
