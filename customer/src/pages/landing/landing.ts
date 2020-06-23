import { HomePage } from './../home/home';
import { Component } from '@angular/core';
import { NavController, Events, MenuController, Platform, ModalController } from 'ionic-angular';
import { ViewTypes, UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { BookingProvider } from '../../providers/booking/booking';
import Swal from 'sweetalert2'
import { SelectBookingPage } from '../selectBooking/selectBooking';
import { GeneralProvider } from '../../providers/API/general/general';
import { SwalProvider } from '../../providers/swal/swal';
import { ModalJoinTablePage } from '../modalJoinTable/modalJoinTable';
import { CartProvider } from '../../providers/cart/cart';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';

@Component({
  selector: 'page-landing',
  templateUrl: 'landing.html',
})
export class LandingPage {
  user: User;
  blockBook: boolean;
  swalInprogress:boolean = false;


  constructor(
    public navCtrl: NavController, public userProvider: UserProvider, public events: Events,
    public bookingProvider: BookingProvider, public menuCtrl: MenuController, public platform: Platform,
    private generalProvider: GeneralProvider, public modalCtrl: ModalController, private swalProvider: SwalProvider,
    public cartProvider: CartProvider, public commonCodeProvider:CommonCodeProvider
  ) {
    this.events.subscribe("bookingIsClose", book =>{
      this.checkBook();
    })
    this.userProvider.getCurrent().take(1).subscribe(usu => {
      this.user = usu;
      this.blockBook = false;
      this.checkBook();
    });
    events.subscribe('menu:opened', () => {
      platform.registerBackButtonAction(() => {
        this.menuCtrl.close().then(() => {
          platform.registerBackButtonAction(() => {
            this.platform.exitApp();
          })
        });
      });
    });
    events.subscribe('menu:closed', () => {
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
  }

  ionViewDidEnter() {
    let menu = this.menuCtrl.get('myMenu')
    menu.swipeEnable(true);
  }
  ionViewWillEnter() {
    let menu = this.menuCtrl.get();
    menu.swipeEnable(true);
    this.menuCtrl.enable(true);
    this.platform.registerBackButtonAction(() => {
      this.platform.exitApp();
    })
  }
  ionViewWillLeave(){
    this.events.unsubscribe('menu:closed');
    this.events.unsubscribe('menu:opened');
  }

  checkBook() {
    let book = this.bookingProvider.bookingCloseToNow;
    if(book && !this.swalInprogress){
      if (book.stayConfirmed != true) {
        this.swalInprogress = true;
        this.blockBook = true;
        this.swalProvider.showUpcomingBooking();
        let btn = document.getElementById("btnShowBookingsConfirm");
        btn.addEventListener("click", () => {
          this.navCtrl.push(SelectBookingPage);
          this.swalInprogress = false;
          this.commonCodeProvider.setTimeOut(function(){ Swal.close(); }, 300);
        });
        let btn2 = document.getElementById("btnShowBookingsDismiss");
        btn2.addEventListener("click", () => {
          this.swalInprogress = false;
          this.commonCodeProvider.setTimeOut(function(){ Swal.close(); }, 300);
        });
      }
    }
  }

  booking() {
    //Reservar mesa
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
    this.userProvider.setNavigation(ViewTypes.TAKE_AWAY);
    this.navCtrl.push(HomePage, { viewType: ViewTypes.TAKE_AWAY });
  }

  joinTable() {
    this.modalCtrl.create(ModalJoinTablePage).present();
  }
}
