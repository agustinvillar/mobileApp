import { HomePage } from './../home/home';
import { Component } from '@angular/core';
import { NavController, Events, MenuController, Platform, ModalController } from 'ionic-angular';
import { ViewTypes, UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { BookingProvider } from '../../providers/booking/booking';
import Swal from 'sweetalert2'
import { SelectBookingPage } from '../selectBooking/selectBooking';
import { SwalProvider } from '../../providers/swal/swal';
import { ModalJoinTablePage } from '../modalJoinTable/modalJoinTable';
import { CartProvider } from '../../providers/cart/cart';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { LoginPage } from '../login/login';
import { LoadingProvider } from '../../providers/loading/loading';
import { AnalyticsProvider } from '../../providers/analytics/analytics';

@Component({
  selector: 'page-landing',
  templateUrl: 'landing.html',
})
export class LandingPage {
  user: User;
  blockBook: boolean;
  swalInprogress: boolean = false;
  userName: string;

  constructor(
    public navCtrl: NavController, public userProvider: UserProvider, public events: Events,
    public bookingProvider: BookingProvider, public menuCtrl: MenuController, public platform: Platform,
    public modalCtrl: ModalController, private swalProvider: SwalProvider, public cartProvider: CartProvider, 
    public commonCodeProvider: CommonCodeProvider, public loadingProvider: LoadingProvider,
    private analyticsProvider: AnalyticsProvider
  ) {
    this.events.subscribe("bookingIsClose", book => {
      if (this.navCtrl.getActive().component != SelectBookingPage)  this.checkBook();
    })
    if (this.userProvider.isLoggedIn()) {
      this.userProvider.getCurrent().take(1).subscribe(usu => {
        this.user = usu;
        this.userName = this.commonCodeProvider.getFirstWord(this.user.name);
        this.blockBook = false;
      });
    }
  }

  ionViewWillEnter() {
    this.loadingProvider.dismiss();
    let menu = this.menuCtrl.get();
    menu.swipeEnable(true);
    this.menuCtrl.enable(true);
    this.platform.registerBackButtonAction(() => {
      if (this.navCtrl.canGoBack()) {
        this.navCtrl.pop();
      }
    });
    this.events.subscribe('menu:opened', () => {
      this.platform.registerBackButtonAction(() => {
        if (this.navCtrl.canGoBack()) {
          this.navCtrl.pop();
        }
      });
    });
    menu.swipeEnable(true);
    this.events.subscribe('menu:closed', () => {
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
  }
  ionViewWillLeave() {
    this.events.unsubscribe('menu:closed');
    this.events.unsubscribe('menu:opened');
  }

  checkBook() {
    let book = this.bookingProvider.bookingCloseToNow;
    if (book && !this.swalInprogress) {
      if (book.stayConfirmed != true) {
        this.swalInprogress = true;
        this.blockBook = true;
        this.swalProvider.showUpcomingBooking();
        let btn = document.getElementById("btnShowBookingsConfirm");
        btn.onclick = (e) => {
          e.stopPropagation();
          btn.addEventListener("click", () => {
            this.navCtrl.push(SelectBookingPage);
            Swal.close();
            this.swalInprogress = false;
          });
          return false; //handled click
        };
        let btn2 = document.getElementById("btnShowBookingsDismiss");
        btn2.addEventListener("click", () => {
          Swal.close();
          this.swalInprogress = false;
        });
      }
    }
  }

  booking() {
    //Reservar mesa
    this.analyticsProvider.logButtonClicked('mn_bookingSelected', 'LANDING');
    let cart = this.cartProvider.get();
    if (cart && cart.total > 0) {
      this.swalProvider.showClearCartEnter();
      let btn = document.getElementById("btnTakeAwayEnterConfirm");
      btn.addEventListener("click", () => {
        Swal.close();
        this.cartProvider.emptyCart();
        this.proceedBooking();
      });
      let btn2 = document.getElementById("btnTakeAwayEnterDismiss");
      btn2.addEventListener("click", () => {
        Swal.close();
      });
    } else {
      this.proceedBooking()
    }
  }

  proceedBooking() {
    this.checkBook();
    if (!this.blockBook) {
      this.userProvider.setNavigation(ViewTypes.BOOKING);
      this.navCtrl.push(HomePage, { viewType: ViewTypes.BOOKING });
    }
  }

  scheduledDish() {
    //Plato programado
    this.userProvider.setNavigation(ViewTypes.BOOKING);
    this.navCtrl.push(HomePage, { viewType: ViewTypes.SCHEDULE_DISH });
  }

  eatInRestaurant() {
    //Comer en restaurante
    this.analyticsProvider.logButtonClicked('mn_eatInRestaurantSelected', 'LANDING');
    let cart = this.cartProvider.get();
    if (cart && cart.total > 0) {
      this.swalProvider.showClearCartEnter();
      let btn = document.getElementById("btnTakeAwayEnterConfirm");
      btn.addEventListener("click", () => {
        Swal.close();
        this.cartProvider.emptyCart();
        this.proceedEatInRestaurant();
      });
      let btn2 = document.getElementById("btnTakeAwayEnterDismiss");
      btn2.addEventListener("click", () => {
        Swal.close();
      });
    } else {
      this.proceedEatInRestaurant();
    }
  }

  proceedEatInRestaurant() {
    this.checkBook();
    if (!this.blockBook) {
      this.userProvider.setNavigation(ViewTypes.EAT_IN_RESTAURANT);
      this.navCtrl.push(HomePage, { viewType: ViewTypes.EAT_IN_RESTAURANT });
    }
  }
  takeAway() {
    //Takeaway
    this.analyticsProvider.logButtonClicked('mn_takeAwaySelected', 'LANDING');
    this.userProvider.setNavigation(ViewTypes.TAKE_AWAY);
    this.navCtrl.push(HomePage, { viewType: ViewTypes.TAKE_AWAY });
  }

  joinTable() {
    this.analyticsProvider.logButtonClicked('mn_joinTable', 'LANDING');
    this.user = this.userProvider.getCurrentUser();
    this.user ? this.modalCtrl.create(ModalJoinTablePage).present() : this.navCtrl.push(LoginPage, { loginNeeded: true });
  }

}
