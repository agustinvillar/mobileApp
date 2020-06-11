import { Component } from '@angular/core';
import { NavController, MenuController, Events, Platform, ModalController } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { StoreProvider } from "../../providers/store/store";
import { TableProvider } from "../../providers/table/table";
import { BookingOpeningPage } from "../bookingOpening/bookingOpening";
import { MapPage } from "../map/map";
import { AboutPage } from "../about/about";
import { TableOpening } from "../../models/tableOpening";
import { Bookings } from "../../models/bookings";
import { UserProvider } from "../../providers/user/user";
import { CategoriesPage } from '../categories/categories';
import moment from 'moment';
import Swal from 'sweetalert2'
import { Store } from '../../models/store';
import { BookingDebt } from '../../models/bookingDebt';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { AdministratebookPage } from '../administratebook/administratebook';
import * as Enums from '../../providers/enums';
import { SwalProvider } from '../../providers/swal/swal';
import { BOOKING_DEBT_AMOUNT } from './../../providers/constants';
import { ModalCancelledPage } from '../modalCancelled/modalCancelled'
import { LoadingProvider } from '../../providers/loading/loading';
import { OrdersPage } from '../orders/orders';
import { PaymentProvider } from '../../providers/payment/payment';
import { OrderProvider } from '../../providers/order/order';
import { Subscription } from 'rxjs';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';


@Component({
  selector: 'page-selectBooking',
  templateUrl: 'selectBooking.html'
})
export class SelectBookingPage {
  bookings: Array<Bookings>;
  canCancelBookingInterval: any;
  filteredBookings: Array<Bookings>;
  store: Store;
  // list of restaurant
  stores: any;
  bookingDisabled: boolean;
  user: any;
  tablesOpened: Array<TableOpening>;
  subscription: Subscription;
  readonly filters = {
    futuras: 'futuras',
    pasadas: 'pasadas'
  };
  bookingFilter: string = this.filters.futuras;
  hourLengthInMinutes = 60;
  thirtyMinutesInMilliseconds = 1800000;

  constructor(
    public nav: NavController, public bookingsProvider: BookingProvider, public platform: Platform, private generalProvider: GeneralProvider,
    public userProvider: UserProvider, public storeProvider: StoreProvider, public events: Events, public navCtrl: NavController,
    public menuCtrl: MenuController, public tableProvider: TableProvider, public settingsProvider: SettingsProvider,
    private swalProvider: SwalProvider, public modalCtrl: ModalController, public loadingProvider: LoadingProvider,
    public paymentProvider: PaymentProvider, public orderProvider: OrderProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public commonCodeProvider: CommonCodeProvider
  ) {
    events.subscribe('menu:closed', () => {
      platform.registerBackButtonAction(() => {
        this.navCtrl.pop();
      });
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
    events.subscribe('menu:opened', () => {
      platform.registerBackButtonAction(() => {
        this.menuCtrl.close();
      });
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
    this.loadingProvider.present('Cargando reservas...');
    this.user = userProvider.getCurrentUser();
    this.subscription = this.bookingsProvider.bookingsSubject.subscribe(res => {
      this.bookings = res;
      this.getBookings();
    })
  }

  ionViewDidLoad() {
    this.stores = this.storeProvider.getStoresFromMemory();
  }

  ionViewDidEnter() {
    this.menuCtrl.enable(true);
    let menu = this.menuCtrl.get('myMenu')
    menu.swipeEnable(true);
  }

  ionViewWillLeave() {
    this.events.unsubscribe('menu:closed');
    this.events.unsubscribe('menu:opened');
    if (this.subscription) this.subscription.unsubscribe();
  }

  filterBookings() {
    if (this.bookings) {
      let now = moment(this.generalProvider.getCalculatedTime(), 'YYYY-MM-DD HH:mm');
      this.filteredBookings = this.bookings.filter(booking => {
        let momentDate = moment(booking.bookingDate, 'YYYY-MM-DD HH:mm');
        if (this.bookingFilter == this.filters.pasadas)
          return now.diff(momentDate) - this.thirtyMinutesInMilliseconds - 1 > 0;
        else
          return now.diff(momentDate) - this.thirtyMinutesInMilliseconds < 0;
      });

      if (this.bookingFilter == this.filters.futuras) {
        this.filteredBookings.sort(function(a, b) {
          if (a.bookingDate > b.bookingDate) { return 1 }
          if (a.bookingDate < b.bookingDate) { return -1 }
          return 0;
        })
      } else {
        this.filteredBookings.sort(function(a, b) {
          if (a.bookingDate > b.bookingDate) { return -1 }
          if (a.bookingDate < b.bookingDate) { return 1 }
          return 0;
        })
      }
      this.filteredBookings.sort(function(a, b) {
        if (a.bookingState == Enums.bookingStatus.Aceptada && b.bookingState != Enums.bookingStatus.Aceptada) { return -1 }
        return 0;
      });
      this.filteredBookings.forEach(book =>{
        book.canCancel = false;
        this.generalProvider.getServerTime().then(time =>{
          let timeNow = moment(time, 'YYYY-MM-DD HH:mm');
          let bookingDate = moment(book.bookingDate, 'YYYY-MM-DD HH:mm');
          if(bookingDate.diff(timeNow, 'minutes') > 60){
            book.canCancel = true;
          }
        });
      })
     this.canCancelBookingInterval = setInterval(()=>{
       this.canCancelBooking();
     }, 10000)
     this.canCancelBookingInterval;
    }
  }

  async getBookings() {
    this.filterDeteledBookings();
    this.filterBookings();

    for (let booking of this.bookings) {
      let distanceCalulated = this.commonCodeProvider.distance(this.user.lat, this.user.long, booking.store.lat, booking.store.long);
      booking.store.distanceFromUser = Number(this.commonCodeProvider.financial(distanceCalulated));
      let now = this.generalProvider.getCalculatedTime();
      let bookDate = moment(booking.bookingDate, "YYYY-MM-DD HH:mm");
      let bookDateSubstracted = moment(booking.bookingDate).subtract(15, 'minutes').format("YYYY-MM-DD HH:mm");
      let bookDateAdded = moment(booking.bookingDate).add(30, 'minutes').format("YYYY-MM-DD HH:mm");
      if (booking.bookingState == Enums.bookingStatus.Aceptada && (now.isAfter(bookDateAdded))) {
        await this.storeProvider.getStoreAsync(booking.store.id).then(async st => {
          let store: any = st;
          await this.storeProvider.cancelBookingTransaction(bookDate, booking.guestQuantity, store).then(res => {
            // this.addDebt(this.bookings[i], customer);
            this.orderProvider.cancelBookingOrders(booking);
            this.bookingsProvider.caduceBooking(booking.id);
            // this.userProvider.updateCustomerDebt(customer);
            this.userProvider.addNotAssistedBooking();
          })
        });
      }
      if (now.isBefore(moment(bookDateSubstracted)) || now.isAfter(moment(bookDateAdded))) {
        booking.bookingDisabled = true;
      }
      else if (booking.bookingState == Enums.bookingStatus.Aceptada) {
        booking.bookingDisabled = false;
      }
    }
    this.loadingProvider.dismiss();
  }

  addDebt(book: Bookings, customer) {
    let penaltyFee = BOOKING_DEBT_AMOUNT;
    if (book.guestQuantity > 2) {
      penaltyFee += (BOOKING_DEBT_AMOUNT * book.guestQuantity - 2);
    }
    let bookingDebt = new BookingDebt();
    bookingDebt.debt = penaltyFee;
    bookingDebt.storeId = book.store.id;
    bookingDebt.storeName = book.store.name;
    bookingDebt.bookingId = book.id;
    bookingDebt.guestQuantity = book.guestQuantity;
    if (!customer.bookingDebt) {
      customer.bookingDebt = [];
    }
    customer.id = book.userId;
    customer.bookingDebt.push(bookingDebt);
  }

  filterDeteledBookings() {
    if (this.bookings != null) {
      this.bookings = this.bookings.filter((book) => {
        return book.bookingState != Enums.bookingStatus.Eliminada && !book.deleted;
      });
    }
  }

  hideLoader() {
    this.loadingProvider.dismiss();
  }

  ionViewDidLeave(){
    clearInterval(this.canCancelBookingInterval);
  }

  confirmBookingOrStay(store, booking) {
    this.swalProvider.showManageBooking();
    let btn = document.getElementById("btnBookingConfirm");
    btn.addEventListener("click", () => {
      this.commonCodeProvider.setTimeOut(function() { Swal.close(); }, 300);
      this.bookingsProvider.updateStayConfirmed(booking.id);
    });
    let btn2 = document.getElementById("btnBookingOpen");
    btn2.addEventListener("click", () => {
      this.commonCodeProvider.setTimeOut(function() { Swal.close(); }, 300);
      this.nav.push(AdministratebookPage, { Store: store, Booking: booking });
    });
    let btn3 = document.getElementById("btnBookingDismiss");
    btn3.addEventListener("click", () => {
      this.commonCodeProvider.setTimeOut(function() { Swal.close(); }, 300);
    });
  }

  viewAddOrders(store, booking) {
    this.nav.push(OrdersPage, { store: store, booking: booking });
  }

  seeDetails(store) {
    this.nav.push(AboutPage, { store: store });
  }

  // opens the booking
  confirmBooking(store, booking) {
    this.storeProvider.getStore(store.id);
    this.nav.push(BookingOpeningPage, { store: store, booking: booking });
  }

  canCancelBooking(){
    this.filteredBookings.forEach(book =>{
      this.generalProvider.getServerTime().then(time =>{
        let timeNow = moment(time, 'YYYY-MM-DD HH:mm');
        let bookingDate = moment(book.bookingDate, 'YYYY-MM-DD HH:mm');
        if(bookingDate.diff(timeNow, 'minutes') > 60){
          book.canCancel = true;
        }
        else{
          book.canCancel = false;
        }
      });
    })
  }

  deleteBooking(booking) {

    let subs = this.storeProvider.get(booking.store.id).subscribe(res => {
      subs.unsubscribe();
      if (res.isEditing || !res.inProduction || res.isBlocked) {
        this.swalProvider.showInfo(
          'El restaurante está en mantenimiento, intente nuevamente en unos minutos',
          'error'
        );
        this.loadingProvider.dismiss();
      } else {
        if (booking.bookingState == Enums.bookingStatus.Cancelada || booking.bookingState == Enums.bookingStatus.Caducada) {
          this.loadingProvider.present('Eliminando...');
          this.bookingsProvider.deleteBooking(booking.id);
          this.loadingProvider.dismiss();
        } else {
          this.generalProvider.getServerTime().then(time => {
            let date = moment(booking.bookingDate);
            let now = moment(time, 'YYYY-MM-DD HH:mm');
            let dateDifference = date.diff(now, 'minutes', true);
            let potentialDebt = BOOKING_DEBT_AMOUNT;
            let debt;
            if (dateDifference < this.hourLengthInMinutes) {
              debt = potentialDebt;
            }
            let swal = this.swalProvider.showCancelBooking(debt);
            let btn = document.getElementById("btnBookingDismiss");
            btn.addEventListener("click", () => {
              Swal.close();
              this.loadingProvider.dismiss();
            });
            let btn2 = document.getElementById("btnBookingConfirm");
            btn2.addEventListener("click", () => {
              Swal.close();
              this.loadingProvider.present('Cancelando reserva...');
              this.storeProvider.getStoreAsync(booking.store.id).then(st => {
                let store: any = st;
                this.paymentProvider.refundBooking(booking.id).then(() => {
                  setTimeout(function() { Swal.close(); }, 300);
                });
                this.storeProvider.cancelBookingTransaction(date, booking.guestQuantity, store).then(() => {
                  this.orderProvider.cancelBookingOrders(booking);
                  booking.bookingState = Enums.bookingStatus.Cancelada;
                  this.generalProvider.getServerTime().then(time=>{ 
                    booking.cancellationDate = moment(time).format('DD-MM-YYYY HH:mm').toString();
                    this.hideLoader();
                    this.bookingsProvider.update(booking).then(() => {
                      this.adminNotificationBadgesProvider.addNotificationBooking(store.id, Enums.bookingStatus.Cancelada)
                      const modalPhoto = this.modalCtrl.create(ModalCancelledPage, { type: 'booking' });
                      modalPhoto.present();
                    });
                  }, () => {
                    this.hideLoader();
                  });
                }, err => {
                  this.swalProvider.showInfo("No se puedo efectuar la devolución", 'error');
                });
              });
            });
          });
        }
      }
    });
  }
  goToMap(store) {
    this.nav.push(MapPage, { bookingStore: store });
  }

  async addOrder(bookingId: string, store: any) {
    //Pasar del store guardado en bookings al Store guardado en stores. (El otro no guarda las categories)
    var storeId = store.id;
    store = await this.storeProvider.getStoreAsync(storeId);
    store = await store.data();
    this.nav.push(CategoriesPage, { store: store, isBooking: true, isTakeAway: true, bookingRef: bookingId });
  }
  // bookingOnHourAfter(time) {
  //   for (let i = 0; i < this.bookings.length; i++) {
  //       let now = moment(time, 'YYYY-MM-DD HH:mm');
  //       let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
  //       let currentTime = moment(currentTimeString, "HH:mm");
  //       let bookingHourAdded = moment((this.bookings[i].bookingHour), 'HH:mm').add(30, 'minutes');
  //       return currentTime.isAfter(bookingHourAdded);
  //   }
  // }

  formatDate(date: string) {
    return moment(date, 'YYYY-MM-DD HH:mm').format('DD/MM/YYYY HH:mm');
  }
}
