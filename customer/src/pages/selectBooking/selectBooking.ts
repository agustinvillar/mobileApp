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
import { AnalyticsProvider } from '../../providers/analytics/analytics';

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
    public notificationProvider: NotificationProvider, private analyticsProvider: AnalyticsProvider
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
        this.filteredBookings.sort(function (a, b) {
          if (a.bookingDate > b.bookingDate) { return 1 }
          if (a.bookingDate < b.bookingDate) { return -1 }
          return 0;
        })
      } else {
        this.filteredBookings.sort(function (a, b) {
          if (a.bookingDate > b.bookingDate) { return -1 }
          if (a.bookingDate < b.bookingDate) { return 1 }
          return 0;
        })
      }
      this.filteredBookings.sort(function (a, b) {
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
    const subs = this.storeProvider.get(booking.store.id).subscribe(async res => {
      subs.unsubscribe();
      if (res.isEditing) {
        this.loadingProvider.dismiss();
        return this.swalProvider.showIsEditingError();
      }

      if (
        booking.bookingState == Enums.bookingStatus.Cancelada ||
        booking.bookingState == Enums.bookingStatus.Caducada ||
        booking.bookingState == Enums.bookingStatus.asistida
      ) {
        this.loadingProvider.present();
        await this.bookingsProvider.deleteBooking(booking.id);
        this.loadingProvider.dismiss();

      } else {
        const time = await this.generalProvider.getServerTime();
        let date = moment(booking.bookingDate);
        let now = moment(time, 'YYYY-MM-DD HH:mm');
        let dateDifference = date.diff(now, 'minutes', true);
        let potentialDebt = BOOKING_DEBT_AMOUNT;
        let debt;
        if (dateDifference < this.hourLengthInMinutes) {
          debt = potentialDebt;
        }

        const swal = await this.swalProvider.showGeneric({
          title: '¿seguro que deseas cancelar la reserva?',
          type: 'warning',
          options: {
            'showCancelButton': true,
            'confirmButtonText': 'cancelar reserva',
            'cancelButtonText': 'volver'
          }
        });

        if (swal.value) {
          this.loadingProvider.present();
          try {
            const store: Store = await this.storeProvider.getStoreAsync(booking.store.id);

            await this.paymentProvider.refundBooking(booking.id);
            await this.storeProvider.cancelBookingTransaction(date, booking.guestQuantity, store);
            this.orderProvider.cancelBookingOrders(booking);
            booking.bookingState = Enums.bookingStatus.Cancelada;
            booking.cancellationDate = moment(time).format('DD-MM-YYYY HH:mm').toString();
            await this.bookingsProvider.update(booking);

            this.adminNotificationBadgesProvider.addNotificationBooking(store.id, Enums.bookingStatus.Cancelada)
            this.notificationProvider.addSoundNotification(store.id, Enums.SoundNotificationType.CANCELED_BOOKING, null, null);

            this.modalCtrl.create(ModalCancelledPage, { type: 'booking' }).present();
          } catch (e) {
            this.analyticsProvider.logButtonClicked('err_cancelBooking', 'SELECT_BOOKING');
            this.swalProvider.showInfo(SWAL_BOOKING_CANCEL_ERROR, 'error');
          }
          this.loadingProvider.dismiss();
        }
      }
    });
  }
  goToMap(store) {
    this.nav.push(MapPage, { bookingStore: store });
  }

  async shareBooking(booking) {
    if (booking.shareCode) {
      this.showBookingCode(booking.shareCode);
    } else {
      const swal = await this.swalProvider.showGeneric({
        title: `¿Ceder su reserva?`,
        lines: [SWAL_GIVE_BOOKING_AWAY],
        type: 'question',
        options: {
          'showCancelButton': true,
          'confirmButtonText': 'ceder',
          'cancelButtonText': 'volver'
        }
      });
      if (!swal.value) return;

      this.loadingProvider.present();
      try {
        await this.paymentProvider.refundBooking(booking.id);
        this.orderProvider.cancelBookingOrders(booking);
        if (!booking.shareCode) {
          const code = await this.commonCodeProvider.returnCode(4, 0);
          await this.bookingsProvider.addBookinShareCode(booking.id, code);
          this.showBookingCode(code);
        }
      } catch (e) {
        this.analyticsProvider.logButtonClicked('err_shareBooking', 'SELECT_BOOKING');
        this.showCantCanelSwal();
      }
      this.loadingProvider.dismiss();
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
      this.swalProvider.showInfo('Código copiado!', 'info', 1200, false);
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

  async joinBooking() {
    const swal = await this.swalProvider.showGeneric({
      title: SWAL_BOOKING_JOIN,
      type: 'info',
      options: {
        input: 'text',
        inputPlaceholder: 'CÓDIGO',
        showCancelButton: true,
        confirmButtonText: 'confirmar',
        cancelButtonText: 'volver',
        allowOutsideClick: false,
        allowEscapeKey: false
      }
    });
    if (!swal.value) return;

    this.loadingProvider.present();
    try {
      const usr = this.userProvider.getCurrentUser();
      await this.bookingsProvider.replaceUserShareCode(
        swal.value,
        this.userProvider.getUid(),
        usr.name,
        usr.email
      );
      this.swalProvider.showInfo(BOOKING_JOIN_SUCCESS, 'success');
    } catch (err) {
      this.analyticsProvider.logButtonClicked('err_joinBooking', 'SELECT_BOOKING');
      this.swalProvider.showInfo(err, 'error');
    }
    this.loadingProvider.dismiss();
  }
}

