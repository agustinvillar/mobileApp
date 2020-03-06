import { Component } from '@angular/core';
import { NavController, Loading, LoadingController, MenuController, Events, Platform } from 'ionic-angular';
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
import { AdminNotificationBadgesProvider } from '../../providers/adminNotificationBadges/adminNotificationBadges';
import { AdministratebookPage } from '../administratebook/administratebook';
import * as Enums from '../../providers/enums';


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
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
  loader: Loading;
  testingEnvironment: boolean;
  menuOpened: boolean = false;
  bookingFilter: string = 'pasadas';

  constructor(public nav: NavController, public bookingsProvider: BookingProvider, public platform: Platform,
    public userProvider: UserProvider, public storeProvider: StoreProvider, public events: Events, public navCtrl: NavController,
    public menuCtrl: MenuController, public tableProvider: TableProvider, public loadingCtrl: LoadingController, private generalProvider: GeneralProvider,
    public settingsProvider: SettingsProvider) {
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
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();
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
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      this.filteredBookings = this.bookings.filter(booking => {
        let momentDate = moment(booking.bookingDate, 'YYYY-MM-DD HH:mm');
        if (this.bookingFilter == 'pasadas')
          return now.diff(momentDate) > 0;
        else 
          return now.diff(momentDate) < 0;
      });
    });
  }

  async getBookings(): Promise<void> {
    await this.bookingsProvider.all().subscribe(bookings => {
      this.userProvider.getCurrent().take(1).subscribe(customer => {
        this.bookings = bookings;
        let prevDebt;
        if(customer.bookingDebt){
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
          if (this.bookings[i].bookingState == "aceptada" && (now.isAfter(bookDateAdded))) {
            this.storeProvider.cancelBookingTransaction(bookDate, this.bookings[i].guestQuantity, this.bookings[i].store.id);
            this.addDebt(this.bookings[i], customer);
            this.bookingsProvider.caduceBooking(this.bookings[i].id);
          }
          if (now.isBefore(moment(bookDateSubstracted)) || now.isAfter(moment(bookDateAdded))) {
            this.bookings[i].bookingDisabled = true;
          }
          else if (this.bookings[i].bookingState == "aceptada") {
            this.bookings[i].bookingDisabled = false;
          }
        }
        if (customer.bookingDebt && customer.bookingDebt && customer.bookingDebt.length > 0 && customer.bookingDebt.length > prevDebt) {
          this.userProvider.updateCustomerDebt(customer);
          this.userProvider.addNotAssistedBooking();
        }
      });
    });
  }

  addDebt(book: Bookings, customer) {
    let penaltyFee = 150;
    if (book.guestQuantity > 2) {
      penaltyFee += (150 * book.guestQuantity - 2);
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
    this.loader = this.loadingCtrl.create({
      content: 'Cargando reservas...',
    });
    this.loader.present();
    if (this.bookings != null) {
      this.bookings = this.bookings.filter((book) => {
        return book.bookingState != Enums.bookingStatus.Eliminada;
      });
    }
    this.loader.dismiss();
  }

  confirmBookingOrStay(store, booking) {
    let twoButtons = 'Al confirmar estadia, todos los pedidos que realices en el restaurant se haran por fuera de Menoo. Si confirmas estadia y no te presentas el restaurant podria incluir costos por no presencia. Si quieres seguir utilizando Menoo por favor selecciona Abrir Mesa en el apartado anterior' +
      '<br><br><div class="swalButtonContainer"><button ion-button round outline id="btnConfirmStay" type="button" role="button" class="customSwalBtnRed roundedButton" style="margin-bottom: -10px;">Confirmar Estadia</button>' +
      '<br><br><button type="button" role="button" ion-button round outline id="btnConfirmTableOpening" round outline class="customSwalBtnGreen roundedButton" style="margin-bottom: -10px;">Abrir Mesa</button>';
    let html;
    html = twoButtons;
    Swal({
      type: 'info',
      title: 'Seleccione una opcion',
      html: html,
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnConfirmStay");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
      this.bookingsProvider.updateStayConfirmed(booking.id);
    });
    let btn2 = document.getElementById("btnConfirmTableOpening");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
      this.nav.push(AdministratebookPage, { Store: store, Booking: booking });
    });
  }
  openTable(store, book) {
    this.loader = this.loadingCtrl.create({
      content: 'Abriendo mesa...',
    });
    this.loader.present();
    this.generalProvider.getServerTime().then(time => {
      this.generalProvider.getServerIncremental().then(incremental => {
        let now = moment(time, 'YYYY-MM-DD HH:mm');
        let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
        let tableOpening = new TableOpening();
        tableOpening.userId = book.userId;
        tableOpening.userName = this.user.name;
        tableOpening.storeId = store.id;
        tableOpening.bookingId = book.id;
        tableOpening.tableNumber = book.tableNumber;
        tableOpening.tableCapacity = book.tableCapacity;
        tableOpening.guestQuantity = book.guestQuantity;
        tableOpening.bookingObservations = book.customberObservations;
        tableOpening.closed = false;
        tableOpening.openedAt = createdAt;
        tableOpening.orders = [];
        tableOpening.totalToPay = 0;
        this.generalProvider.getServerTime().then(time => {
          this.generalProvider.getServerIncremental().then(incremental => {
            this.tableProvider.registerTableOpeningAndFamily(tableOpening, store, time, incremental, null ,null).then(suc => {
            }, err => {
              Swal({
                type: 'warning',
                title: 'Error',
                text: 'No se ha podido abrir la mesa',
                showConfirmButton: true,
              });
            })
          });
        });
      });
    });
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
      if (res.isEditing || (this.testingEnvironment && !res.testingResto) || (!this.testingEnvironment && res.testingResto) || !res.inProduction || res.isBlocked) {
        Swal({
          type: 'error',
          title: 'Oops',
          html: 'El restaurante esta en mantenimiento, intente nuevamente en unos minutos',
          showConfirmButton: true,
          confirmButtonColor: '#4abdac',
          confirmButtonText: 'Ok',
        });
      } else {
        if (booking.bookingState == 'cancelada' || booking.bookingState == 'caducada') {
          this.bookingsProvider.deleteBooking(booking.id);
        } else {
          this.generalProvider.getServerTime().then(time => {
            let date = moment(booking.bookingDate);
            let now = moment(time, 'YYYY-MM-DD HH:mm');
            let diff = date.diff(now, 'minutes', true);
            let potentialDebt = 150;
            let title = 'Cancelar Reserva';
            let body = 'seguro que desea cancelar esta reserva?' +
              '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Cancelar reserva' + '</button>' +
              '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'No cancelar' + '</button><br></div>';
            if (diff < 60) {
              title = 'Multa!';
              body = 'Estas a menos de una hora de la reserva, si cancelas se te asignara una multa de: $' + potentialDebt +
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Cancelar reserva' + '</button>' +
                '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'No cancelar' + '</button><br></div>';
            }
            Swal({
              type: 'warning',
              title: title,
              html: body,
              showCancelButton: false,
              showConfirmButton: false,
            });
            let btn = document.getElementById("btnGiveOptionsOk");
            btn.addEventListener("click", (e: Event) => {
              Swal.close();
            });
            let btn2 = document.getElementById("btnGiveOptionsCancel");
            btn2.addEventListener("click", (e: Event) => {
              this.storeProvider.cancelBookingTransaction(date, booking.guestQuantity, booking.store.id).then(res => {
                booking.bookingState = 'cancelada';
                this.bookingsProvider.update(booking);
              });
              Swal.close();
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
  showErrorSwal(title, msg, type) {
    Swal({
      title: title,
      html: msg,
      type: type,
      showConfirmButton: true,
    });
  }
}
