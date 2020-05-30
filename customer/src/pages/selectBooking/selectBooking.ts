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
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';


@Component({
  selector: 'page-selectBooking',
  templateUrl: 'selectBooking.html'
})
export class SelectBookingPage {
  bookings: Array<Bookings>;
  filteredBookings: Array<Bookings>;
  store: Store;
  // list of restaurant
  stores: any;
  bookingDisabled: boolean;
  user: any;
  tablesOpened: Array<TableOpening>;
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
    public paymentProvider:PaymentProvider, public orderProvider:OrderProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider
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

    this.user = userProvider.getCurrentUser();
    // get list bookings from firebase
    // bookingsProvider.all().subscribe(bookings => this.bookings = bookings);
    let bookingsPromise = this.getBookings();
    setTimeout(function() {
    }, 2000);
  }

  ionViewDidLoad() {
    this.stores = this.storeProvider.getStoresFromMemory();
  }

  ionViewDidEnter() {
    this.menuCtrl.enable(true);
    let menu = this.menuCtrl.get('myMenu')
    menu.swipeEnable(true);
  }

  filterBookings() {
    if (this.bookings) {
      this.generalProvider.getServerTime().then(time => {
        let now = moment(time, 'YYYY-MM-DD HH:mm');
        this.filteredBookings = this.bookings.filter(booking => {
          let momentDate = moment(booking.bookingDate, 'YYYY-MM-DD HH:mm');
          if (this.bookingFilter == this.filters.pasadas)
          return now.diff(momentDate) - this.thirtyMinutesInMilliseconds - 1 > 0;
          else
          return now.diff(momentDate) - this.thirtyMinutesInMilliseconds < 0;
        });

        if (this.bookingFilter == this.filters.futuras){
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
        })
      });
    }
  }

  async getBookings(): Promise<void> {
    await this.bookingsProvider.all().subscribe(bookings => {
      this.userProvider.getCurrent().take(1).subscribe(customer => {
        this.bookings = bookings;
        let prevDebt;
        if (customer.bookingDebt) {
          prevDebt = customer.bookingDebt.length;
        }
        this.filterDeteledBookings();
        this.filterBookings();

        for (let i = 0; i < this.bookings.length; i++) {
          let distanceCalulated = this.distance(this.user.lat, this.user.long, this.bookings[i].store.lat, this.bookings[i].store.long);
          this.bookings[i].store.distanceFromUser = Number(this.financial(distanceCalulated));
          let now = this.generalProvider.getCalculatedTime();
          let bookDate = moment(this.bookings[i].bookingDate, "YYYY-MM-DD HH:mm");
          let bookDateSubstracted = moment(this.bookings[i].bookingDate).subtract(15, 'minutes').format("YYYY-MM-DD HH:mm");
          let bookDateAdded = moment(this.bookings[i].bookingDate).add(30, 'minutes').format("YYYY-MM-DD HH:mm");
          if (this.bookings[i].bookingState == Enums.bookingStatus.Aceptada && (now.isAfter(bookDateAdded))) {
            this.storeProvider.getStoreAsync(this.bookings[i].store.id).then(st => {
              let store: any = st;
              this.storeProvider.cancelBookingTransaction(bookDate, this.bookings[i].guestQuantity, store).then(res=>{
                // this.addDebt(this.bookings[i], customer);
                this.orderProvider.cancelBookingOrders(this.bookings[i]);
                this.bookingsProvider.caduceBooking(this.bookings[i].id);
                // this.userProvider.updateCustomerDebt(customer);
                this.userProvider.addNotAssistedBooking();
              })
            });
          }
          if (now.isBefore(moment(bookDateSubstracted)) || now.isAfter(moment(bookDateAdded))) {
            this.bookings[i].bookingDisabled = true;
          }
          else if (this.bookings[i].bookingState == Enums.bookingStatus.Aceptada) {
            this.bookings[i].bookingDisabled = false;
          }
        }
      });
    });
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
    this.loadingProvider.present('Cargando reservas...');
    if (this.bookings != null) {
      this.bookings = this.bookings.filter((book) => {
        return book.bookingState != Enums.bookingStatus.Eliminada;
      });
    }
    this.hideLoader();
  }

  hideLoader() {
    this.loadingProvider.dismiss();
  }

  confirmBookingOrStay(store, booking) {
    this.swalProvider.showManageBooking();

    let btn = document.getElementById("btnBookingConfirm");
    btn.addEventListener("click", () => {
      setTimeout(function() { Swal.close(); }, 300);
      this.bookingsProvider.updateStayConfirmed(booking.id);
    });
    let btn2 = document.getElementById("btnBookingOpen");
    btn2.addEventListener("click", () => {
      setTimeout(function() { Swal.close(); }, 300);
      this.nav.push(AdministratebookPage, { Store: store, Booking: booking });
    });
    let btn3 = document.getElementById("btnBookingDismiss");
    btn3.addEventListener("click", () => {
      setTimeout(function() { Swal.close(); }, 300);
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
              setTimeout(function() { Swal.close(); }, 300);
              this.loadingProvider.dismiss();
            });
            let btn2 = document.getElementById("btnBookingConfirm");
            btn2.addEventListener("click", () => {
              this.loadingProvider.present('Cancelando reserva...');
              this.storeProvider.getStoreAsync(booking.store.id).then(st => {
                let store: any = st;
                // this.paymentProvider.refundBooking(booking.id).then(() => {

                //   setTimeout(function() { Swal.close(); }, 300);
                // });
                Swal.close();
                this.storeProvider.cancelBookingTransaction(date, booking.guestQuantity, store).then(() => {
                  this.orderProvider.cancelBookingOrders(booking);
                  booking.bookingState = Enums.bookingStatus.Cancelada;
                  this.hideLoader();
                  this.bookingsProvider.update(booking).then(() => {
                    this.adminNotificationBadgesProvider.addNotificationBooking(store.id, Enums.bookingStatus.Cancelada)
                    const modalPhoto = this.modalCtrl.create(ModalCancelledPage, { type: 'booking' });
                    modalPhoto.present();
                  });
                }, () => {
                  this.hideLoader();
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

  distance(lat1, lon1, lat2, lon2) {
    let p = 0.017453292519943295;    // Math.PI / 180
    let c = Math.cos;
    let a = 0.5 - c((lat2 - lat1) * p) / 2 +
      c(lat1 * p) * c(lat2 * p) *
      (1 - c((lon2 - lon1) * p)) / 2;

    return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
  }
  financial(x) {
    return Number.parseFloat(x).toFixed(2);
  }

  formatDate(date: string) {
    return moment(date, 'YYYY-MM-DD HH:mm').format('DD/MM/YYYY HH:mm');
  }
}
