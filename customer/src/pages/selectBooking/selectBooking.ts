import { Component } from '@angular/core';
import { NavController, AlertController, Events, Loading, LoadingController, Platform, MenuController } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { StoreProvider } from "../../providers/store/store";
import { TableProvider } from "../../providers/table/table";
import { BookingOpeningPage } from "../bookingOpening/bookingOpening";
import { MapPage } from "../map/map";
import { AboutPage } from "../about/about";
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
import { TableOpening } from "../../models/tableOpening";
import { Bookings } from "../../models/bookings";
import { UserProvider } from "../../providers/user/user";
import { CategoriesPage } from '../categories/categories';
import moment from 'moment';
import { BookingsCalendar } from '../../models/bookingsCalendar';
import { AngularFirestore } from 'angularfire2/firestore';
import * as firebase from 'firebase';
import Swal from 'sweetalert2'
import { Store } from '../../models/store';
import { BookingDebt } from '../../models/bookingDebt';
import { User } from '../../models/user';
import { nullSafeIsEquivalent } from '@angular/compiler/src/output/output_ast';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';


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

  constructor(public afs: AngularFirestore, public nav: NavController, public bookingsProvider: BookingProvider, public alertController: AlertController,
    public userProvider: UserProvider, public tableProdiver: TableProvider, public storeProvider: StoreProvider,
    public events: Events, public platform: Platform, public navCtrl: NavController, public menuCtrl: MenuController, public tableProvider: TableProvider, public loadingCtrl: LoadingController, private generalProvider: GeneralProvider,
    public settingsProvider: SettingsProvider) {
    this.user = userProvider.getCurrentUser();
    // get list bookings from firebase
    // bookingsProvider.all().subscribe(bookings => this.bookings = bookings);
    this.filterDeteledBookings();
    let bookingsPromise = this.getBookings();
    setTimeout(function() {
    }, 2000);
    menuCtrl.enable(false);
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();
  }

  async getBookings(): Promise<void> {
    await this.bookingsProvider.all().subscribe(bookings => {
      this.bookings = bookings;
      console.log(this.bookings);
      this.filterDeteledBookings();
      this.bookings.sort(function(a, b) {
        if (a.bookingDate > b.bookingDate || a.bookingHour > b.bookingHour) {
          return 1
        }
        if (a.bookingDate < b.bookingDate || a.bookingHour < b.bookingHour) {
          return -1
        }
        return 0;
      });
      for (let i = 0; i < this.bookings.length; i++) {
        let distanceCalulated = this.distance(this.user.lat, this.user.long, this.bookings[i].store.lat, this.bookings[i].store.long);
        this.bookings[i].store.distanceFromUser = Number(this.financial(distanceCalulated));
        this.generalProvider.getServerTime().then(time => {
          let now = moment(time, 'YYYY-MM-DD HH:mm')
          let bookDate = moment(this.bookings[i].bookingDate, "YYYY-MM-DD HH:mm");
          let bookDateSubstracted = moment(this.bookings[i].bookingDate).subtract(15, 'minutes').format("YYYY-MM-DD HH:mm");
          let bookDateAdded = moment(this.bookings[i].bookingDate).add(30, 'minutes').format("YYYY-MM-DD HH:mm");;

          if (this.bookings[i].bookingState != "caducada" && this.bookings[i].bookingState != "cancelada" && (now.isAfter(bookDateAdded))) {
            let flag = this.bookings[i].bookingState == "aceptada";
            this.cancelIntervalsForBooking(this.bookings[i], "caducada");
            let bookingDateFormatted = moment(this.bookings[i].bookingDate, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
            this.freeTableTransaction(bookingDateFormatted, this.bookings[i].tableNumber, this.bookings[i].store);
            if (flag) {
              this.addDebt(this.bookings[i]);
            }
          }
          if (now.isBefore(moment(bookDateSubstracted)) || now.isAfter(moment(bookDateAdded))) {
            this.bookings[i].bookingDisabled = true;
          }
          else if (this.bookings[i].bookingState == "aceptada") {
            this.bookings[i].bookingDisabled = false;
          }
        });
      }
    });
  }

  addDebt(book: Bookings) {
    this.storeProvider.get(book.store.id).take(1).subscribe(store => {
      this.userProvider.getCurrent().take(1).subscribe(customer => {
        let penaltyFee = 150;
        if (book.guestQuantity > 2) {
          penaltyFee += (150 * book.guestQuantity - 2);
        }
        let bookingDebt = new BookingDebt();
        bookingDebt.debt = penaltyFee;
        bookingDebt.storeId = book.store.id;
        bookingDebt.bookingId = book.id;
        bookingDebt.guestQuantity = book.guestQuantity;
        if (!customer.bookingDebt) {
          customer.bookingDebt = [];
        }
        customer.id = book.userId;
        customer.bookingDebt.push(bookingDebt);
        console.log("updateUser");
        this.userProvider.updateCustomerDebt(customer);
        this.userProvider.addNotAssistedBooking();
      });
    });
  }

  ionViewDidLoad() {
    this.stores = this.storeProvider.getStoresFromMemory();
  }
  filterDeteledBookings() {
    if (this.bookings != null) {
      this.bookings = this.bookings.filter((book) => {
        return book.bookingState != "eliminada";
      });
    }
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
      booking.stayConfirmed = true;
      this.bookingDisabled = true;
      this.bookingsProvider.update(booking);
    });
    let btn2 = document.getElementById("btnConfirmTableOpening");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
      this.storeProvider.getStore(store.id);
      this.openTable(store, booking);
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
        let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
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
        console.log("Open table without Dely");
        this.tableProvider.setTableBusy(book.store, book.tableNumber, false, incremental).then(res => {
          let subs = this.storeProvider.get(book.store.id).subscribe(res => {
            subs.unsubscribe();
            this.store = res;
            this.tableProvider.registerTableOpening(res, tableOpening).then((res) => {
              this.registerTableOpeningFam(tableOpening, book);
            });
          });
        },
          err => {
            this.showErrorSwal('No se pudo abrir la mesa', "La mesa esta ocupada, contacte el servicio del restaurante por favor!", "error");
            this.loader.dismiss();
          });
      });
    });
  }

  registerTableOpeningFam(tableOpening, book) {

    this.tableProvider.registerTableOpeningFamily(this.store, tableOpening, null).then(res => {
      this.tableProvider.returnTableFamByHost(book.userId).take(1).subscribe(f => {
        this.tableProvider.updateCurrentFamily(f[0].id);
        this.tableProvider.setId(f[0].id);
        this.tableProvider.setCurrentTableOpeningFamily(f[0]);
        this.loader.dismiss();
        this.events.publish('FoundTableFamily', f[0]);
        book.tableOpened = true;
        this.bookingsProvider.update(book);
        this.storeProvider.updateTableNotification(this.store, book.table.numberId);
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
            if (booking.guestQuantity > 2) {
              potentialDebt += (150 * (booking.guestQuantity - 2));
            }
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
              this.cancelBookingScript(booking);
              Swal.close();
            });
          });
        }
      }
    });
  }

  cancelBookingScript(booking) {
    let bookingDateFormatted = moment(booking.bookingDate, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD HH:mm");
    this.freeTableTransaction(bookingDateFormatted, booking.tableNumber, booking.store);
    this.cancelIntervalsForBooking(booking, "cancelada");
  }

  freeTableTransaction(date, tableNum, store: Store) {
    const documentReference = this.afs.doc<Store>('stores/' + store.id);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let store = doc.data();
          store.tables[tableNum - 1].bookingDates = store.tables[tableNum - 1].bookingDates.filter(d => d != date);
          t.update(documentReference.ref, {
            updatedAt: Date.now(),
            tables: store.tables,
          });
        });
    });
  }

  cancelIntervalsForBooking(booking, status) {
    let date = moment(booking.bookingDate, "YYYY-MM-DD HH:mm");
    let day = date.date();
    let month = date.month() + 1;
    let subs = this.storeProvider.get(booking.store.id).subscribe(store => {
      subs.unsubscribe();
      this.generalProvider.getServerTime().then(time => {
        this.bookingsProvider.getBookingCalendarForDay(store.id, day, month, booking.guestQuantity).then(cal => {
          this.bookingsProvider.getNextDayCalendar(cal[0], time).then(cal2 => {
            if (this.bookingsProvider.getIfTimeFits(store, booking.bookingHour, cal[0], cal2[0], false, false)) {
              if (this.bookingsProvider.getTimeFitsSplit()) {
                let miss = this.bookingsProvider.getMissing();
                this.bookingsProvider.bookingTransactionSingle(store, booking.bookingHour, cal[0].id, cal[0], cal2[0], false, false);
                this.bookingsProvider.bookingTransactionSingle(store, booking.bookingHour, cal2[0].id, cal[0], cal2[0], miss, false);
              } else {
                this.bookingsProvider.bookingTransactionSingle(store, booking.bookingHour, cal[0].id, cal[0], false, false, false);
              }
              booking.bookingState = status;
              this.bookingsProvider.update(booking);
            }
          });
        });
      });
    })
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
