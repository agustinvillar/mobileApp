import { Component } from '@angular/core';
import { NavController, MenuController, Events, Platform, ModalController } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { StoreProvider } from "../../providers/store/store";
import { TableProvider } from "../../providers/table/table";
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
import * as Enums from '../../providers/enums';
import { SwalProvider } from '../../providers/swal/swal';
import { BOOKING_DEBT_AMOUNT, NOT_SHOW_STORE_BEYOND } from './../../providers/constants';
import { ModalCancelledPage } from '../modalCancelled/modalCancelled'
import { LoadingProvider } from '../../providers/loading/loading';
import { OrdersPage } from '../orders/orders';
import { PaymentProvider } from '../../providers/payment/payment';
import { OrderProvider } from '../../providers/order/order';
import { Subscription } from 'rxjs';
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { CartProvider } from '../../providers/cart/cart';
import { ModalJoinTablePage } from '../modalJoinTable/modalJoinTable';
import { NotificationProvider } from '../../providers/notification/notification';
import { BOOKING_JOIN_SUCCESS, REFUND_ERROR, SWAL_GIVE_BOOKING_AWAY, SWAL_BOOKING_JOIN, SWAL_BOOKING_CANCEL_ERROR } from '../../providers/errors';

declare var cordova: any;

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
  subscription: Subscription;
  readonly filters = {
    futuras: 'futuras',
    pasadas: 'pasadas'
  };
  bookingFilter: string = this.filters.futuras;
  hourLengthInMinutes = 60;
  thirtyMinutesInMilliseconds = 1800000;
  distanceBeyond: number = NOT_SHOW_STORE_BEYOND;

  constructor(
    public nav: NavController, public bookingsProvider: BookingProvider, public platform: Platform, private generalProvider: GeneralProvider,
    public userProvider: UserProvider, public storeProvider: StoreProvider, public events: Events, public navCtrl: NavController,
    public menuCtrl: MenuController, public tableProvider: TableProvider, public settingsProvider: SettingsProvider,
    private swalProvider: SwalProvider, public modalCtrl: ModalController, public loadingProvider: LoadingProvider,
    public paymentProvider: PaymentProvider, public orderProvider: OrderProvider, public adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    public commonCodeProvider: CommonCodeProvider, public cartProvider: CartProvider,
    public notificationProvider: NotificationProvider
  ) {
    this.loadingProvider.present('Cargando reservas...');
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

  ionViewWillEnter() {
    this.userProvider.bookingChecks(false);
    this.events.subscribe('menu:closed', () => {
      this.platform.registerBackButtonAction(() => {
        this.navCtrl.pop();
      });
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
    this.events.subscribe('menu:opened', () => {
      this.platform.registerBackButtonAction(() => {
        this.menuCtrl.close();
      });
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
    this.user = this.userProvider.getCurrentUser();
    this.subscription = this.bookingsProvider.bookingsSubject.subscribe(res => {
      this.userProvider.bookingChecks(false);
      this.bookings = res;
      this.getBookings();
    })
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
    }
  }

  async getBookings() {
    this.filterDeteledBookings();
    this.filterBookings();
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

  ionViewDidLeave() {

  }

  confirmBookingOrStay(store, booking) {
    this.nav.push(ModalJoinTablePage, { storeId: store.id, booking: booking });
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
    this.nav.push(ModalJoinTablePage, { storeId: store.id });
  }

  deleteBooking(booking) {
    let subs = this.storeProvider.get(booking.store.id).subscribe(res => {
      subs.unsubscribe();
      if (res.isEditing) {
        this.swalProvider.showInfo(
          'El restaurante está en mantenimiento, intente nuevamente en unos minutos',
          'error'
        );
        this.loadingProvider.dismiss();
      } else {
        if (booking.bookingState == Enums.bookingStatus.Cancelada || booking.bookingState == Enums.bookingStatus.Caducada || booking.bookingState == Enums.bookingStatus.asistida) {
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
              Swal.close();
              this.loadingProvider.dismiss();
              this.loadingProvider.present();
              this.storeProvider.getStoreAsync(booking.store.id).then(st => {
                let store: any = st;
                this.paymentProvider.refundBooking(booking.id).then(() => {
                  this.storeProvider.cancelBookingTransaction(date, booking.guestQuantity, store).then(() => {
                    this.orderProvider.cancelBookingOrders(booking);
                    booking.bookingState = Enums.bookingStatus.Cancelada;
                    booking.cancellationDate = moment(time).format('DD-MM-YYYY HH:mm').toString();
                    this.hideLoader();
                    this.bookingsProvider.update(booking).then(() => {
                      this.adminNotificationBadgesProvider.addNotificationBooking(store.id, Enums.bookingStatus.Cancelada)
                      this.notificationProvider.addSoundNotification(store.id, Enums.SoundNotificationType.CANCELED_BOOKING, null, null);
                      const modalPhoto = this.modalCtrl.create(ModalCancelledPage, { type: 'booking' });
                      modalPhoto.present();
                    });
                  }, () => {
                    this.hideLoader();
                  });
                }).catch(e => {
                  this.hideLoader();
                  this.swalProvider.showInfo(SWAL_BOOKING_CANCEL_ERROR, 'error');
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

  shareBooking(booking) {
    if (booking.shareCode) {
      this.showBookingCode(booking.shareCode);
    } else {
      this.swalProvider.showConfirm('Ceder', 'confirmBookShare', 'Volver', 'cancelBookingShare', 'Ceder su reserva?', SWAL_GIVE_BOOKING_AWAY, 'warning');
      let btn = document.getElementById("confirmBookShare");
      btn.addEventListener("click", () => {
        this.loadingProvider.present();
        Swal.close();
        this.paymentProvider.refundBooking(booking.id).then(() => {
          this.orderProvider.cancelBookingOrders(booking).then(res => {
            if (!booking.shareCode) {
              this.commonCodeProvider.returnCode(4, 0).then(res => {
                this.bookingsProvider.addBookinShareCode(booking.id, res).then(finished => {
                  this.showBookingCode(res);
                  this.loadingProvider.dismiss();
                });
              });
            }
          }, err => {
            this.showCantCanelSwal();
            this.loadingProvider.dismiss();
          })
        }, err => {
          this.showCantCanelSwal();
          this.loadingProvider.dismiss();
        });
      });
      let btn2 = document.getElementById("cancelBookingShare");
      btn2.addEventListener("click", () => {
        Swal.close();
      });
    }
  }

  showCantCanelSwal() {
    this.swalProvider.showInfo(REFUND_ERROR, 'error');
  }


  showBookingCode(code) {
    this.swalProvider.showCopyPaste('Codigo para compartir', code);
    let btn2 = document.getElementById("inputSwalCopyButton");
    btn2.addEventListener("click", () => {
      cordova.plugins.clipboard.copy(code);
    });
  }

  async addOrder(bookingId: string, store: any) {
    //Pasar del store guardado en bookings al Store guardado en stores. (El otro no guarda las categories)
    var storeId = store.id;
    store = await this.storeProvider.getStoreAsync(storeId);
    store = await store.data();
    this.cartProvider.clearCart();
    this.nav.push(CategoriesPage, { store: store, isBooking: true, isTakeAway: true, bookingRef: bookingId });
  }

  formatDate(date: string) {
    return moment(date, 'YYYY-MM-DD HH:mm').format('DD/MM/YYYY HH:mm');
  }

  joinBooking() {
    this.swalProvider.showInput(
      SWAL_BOOKING_JOIN,
      'text',
      'código',
      'warning'
    ).then(async input => {
      if (input.value) {
        this.loadingProvider.present();
        let usr = this.userProvider.getCurrentUser();
        this.bookingsProvider.replaceUserShareCode(input.value, this.userProvider.getUid(), usr.name, usr.email).then(() => {
          this.loadingProvider.dismiss();
          this.swalProvider.showInfo(BOOKING_JOIN_SUCCESS, 'success');
        }, err => {
          this.swalProvider.showInfo(err, 'error');
          this.loadingProvider.dismiss();
        });
      }
    });
  }
}

