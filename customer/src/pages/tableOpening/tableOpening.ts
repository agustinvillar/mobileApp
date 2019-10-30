import { Component } from '@angular/core';
import { NavController, NavParams, AlertController, Events, LoadingController, Loading, MenuController, Platform } from 'ionic-angular';
import { TableProvider } from "../../providers/table/table";
import { StoreProvider } from "../../providers/store/store";
import { CartProvider } from "../../providers/cart/cart";
import { Cart } from "../../models/cart";
import { CartPage } from "../cart/cart";
import { TableOpening } from "../../models/tableOpening";
import { TableOpeningLandingPage } from "../tableOpeningLanding/tableOpeningLanding";
import { CommonCodeProvider } from "../../providers/commonCode/commonCode";
import Swal from 'sweetalert2'
declare let swal: any;
import moment from 'moment';
import { Table } from '../../models/table';
import { UserProvider } from '../../providers/user/user';
import { HomePage } from '../home/home';
import firebase from 'firebase';
import { Store } from '../../models/store';
import { AngularFirestore } from 'angularfire2/firestore';
import { User } from '../../models/user';
import { BookingsCalendar } from '../../models/bookingsCalendar';
import { BookingProvider } from '../../providers/booking/booking';
import { Calendar } from 'ionic-native';
import { timeout } from 'rxjs/operators';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-tableOpening',
  templateUrl: 'tableOpening.html'

})
export class TableOpeningPage {
  userId: string;
  user: User;
  currentTable: any;
  customerNumber: any;
  cart: Cart;
  // working days
  table: Table;
  myDate: any;
  store: any;
  isOpen: boolean = true;
  customberObservations: string = "";
  freeTables: any;
  tableOpening: TableOpening;
  simpleColumns: any;
  tableOpenClicked: boolean;
  openTableClicked: boolean;
  openText: string;
  loader: Loading;
  testingEnvironment: boolean;

  constructor(public afs: AngularFirestore, public nav: NavController, public navParams: NavParams, public alertCtrl: AlertController, public tableProvider: TableProvider,
    public storeProvider: StoreProvider, public userProvider: UserProvider, public cartProvider: CartProvider
    , public commonCodeProvider: CommonCodeProvider, public events: Events, public bookingProvider: BookingProvider,
    public loadingCtrl: LoadingController, private generalProvider: GeneralProvider, public settingsProvider: SettingsProvider,
    public menuCtrl: MenuController, public platform: Platform) {
    this.userId = tableProvider.getUserId();
    this.user = this.userProvider.getCurrentUser();
    this.store = this.navParams.get('store');
    this.table = this.navParams.get('table');
    this.currentTable = this.table;
    this.customerNumber = 2;
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();
    this.simpleColumns = [
      {
        name: 'col1',
        options: [
          { text: '1', value: '1' },
          { text: '2', value: '2' },
          { text: '3', value: '3' },
          { text: '4', value: '4' },
          { text: '5', value: '5' },
          { text: '6', value: '6' },
          { text: '7', value: '7' },
          { text: '8', value: '8' },
          { text: '9', value: '9' },
          { text: '10', value: '10' }
        ]
      }];
    this.loadChecks();

    this.events.subscribe("restoUpdate", (res) => {
      if (res.id == this.store) {
        this.store = res;
        this.loadChecks();
      }
    });
  }

  updateTables() {
    this.freeTables = this.storeProvider.getFreeTablesComplete(this.store);
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      this.nav.pop();
    })
    this.menuCtrl.enable(false);
  }

  ionViewWillLeave() {
    this.events.unsubscribe("restoUpdate");
  }

  loadChecks() {
    this.checkIfItsEditing(this.store);
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      this.openTableClicked = false;

      this.isOpen = this.storeIsOpen(this.store.open, this.store.closes, time);
      if (this.store.secondShift) {
        this.isOpen = (this.isOpen || this.storeIsOpen(this.store.secondOpen, this.store.secondCloses, time));
      }
      this.freeTables = this.storeProvider.getFreeTablesComplete(this.store);
      this.tableOpenClicked = false;
      if (this.isOpen == false) {
        Swal({
          title: 'El restaurante se encuentra cerrado!',
          type: 'warning'
        });
      }
      this.cart = this.cartProvider.get();
    });
  }
  checkIfItsEditing(store) {
    if (store.isEditing || (this.testingEnvironment && !store.testingResto) || (!this.testingEnvironment && store.testingResto) || !store.inProduction || store.isBlocked) {
      Swal({
        type: 'error',
        title: 'El restaurante esta en mantenimiento lo sentimos',
        showConfirmButton: true,
        confirmButtonColor: '#4abdac',
        confirmButtonText: 'Ok',
      });
      this.nav.push(HomePage);
    }
  }

  storeIsOpen(open, close, time) {
    if (this.store.open24Hours) {
      this.isOpen = true;
      this.openText = "24 horas";
    } else {
      if (this.store.secondShift) {
        this.openText = this.store.open + "h a " + this.store.closes + "h y de " + this.store.secondOpen + "h a " + this.store.secondCloses + "h";
      } else {
        this.openText = this.store.open + "h a " + this.store.closes + "h";
      }
    }
    return this.commonCodeProvider.storeIsOpen(open, close, this.store, timeout);
  }
  //Checks if cart has pending orders and notifies the user. If user continues, cart is emptied.
  checkCart(store) {
    if (this.cartProvider.calculateItemsCount() > 0) {
      Swal({
        title: "Abrir Mesa?",
        type: "warning",
        html: 'Tiene pedidos sin hacer en su carrito, si continua seran eliminados!' +
          '<br><br><div class="swalButtonContainer"><button id="btncheckCartCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
          '<button id="btncheckCartOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Continuar' + '</button><br></div>',
        showCancelButton: false,
        showConfirmButton: false
      });
      let btn = document.getElementById("btncheckCartOk");
      btn.addEventListener("click", (e: Event) => {
        Swal.close();
        this.cartProvider.emptyCart();
        for (let i = 0; i < this.cart.stores.length; i++) {
          this.cart.stores[i].subTotal = 0;
        }
        this.loader = this.loadingCtrl.create({
          content: 'Abriendo mesa...',
          dismissOnPageChange: true
        });
        this.loader.present();
        this.openTable(store);
      });
      let btn2 = document.getElementById("btncheckCartCancel");
      btn2.addEventListener("click", (e: Event) => {
        Swal.close();
        this.nav.setRoot(CartPage);
      });

    } else {
      this.loader = this.loadingCtrl.create({
        content: 'Abriendo mesa...',
        dismissOnPageChange: true
      });
      this.loader.present();
      this.openTable(store);
    }
  }

  bookingCalendarTransaction(store, time, tableOpening) {
    this.generalProvider.getServerTime().then(time => {
      let date = moment(time, 'YYYY-MM-DD HH:mm');
      let day = date.date();
      let month = date.month() + 1;
      this.bookingProvider.getBookingCalendarForDay(store.id, day, month, this.currentTable.capacity).then(cal => {
        this.bookingProvider.getNextDayCalendar(cal[0], time).then(cal2 => {
          if (this.bookingProvider.getIfTimeFits(store, time, cal[0], cal2[0], false, true)) {
            if (this.bookingProvider.getTimeFitsSplit()) {
              this.bookingProvider.bookingTransactionSingle(store, time, cal[0].id, cal[0], cal2[0], false, true).then(res => {
                let miss = this.bookingProvider.getMissing();
                this.bookingProvider.bookingTransactionSingle(store, time, cal2[0].id, cal[0], cal2[0], miss, true).then(res => {
                  this.tableProvider.setTableBusy(this.store, this.currentTable.numberId, false).then(res => {
                    this.tableProvider.registerTableOpening(this.store, tableOpening).then((res) => {
                      this.registerTableOpeningFam(tableOpening);
                    });
                  },
                    err => {
                      let miss = this.bookingProvider.getMissing();
                      this.bookingProvider.bookingTransactionSingle(store, time, cal[0].id, cal[0], cal2[0], false, false);
                      this.bookingProvider.bookingTransactionSingle(store, time, cal2[0].id, cal[0], cal2[0], miss, false);
                      this.showErrorSwal('No se pudo abrir la mesa', "La mesa ha sido ocupada lo sentimos!", "error");
                      this.loader.dismiss();
                    });
                },
                  err => {
                    //HACER ROLLBACK
                    this.bookingProvider.bookingTransactionSingle(store, time, cal[0].id, cal[0], cal2[0], false, false);
                    if (err == "reservado") {
                      Swal({
                        type: 'error',
                        title: 'Lo sentimos, el horario ya fue reservado o es muy proximo a otra reserva',
                        showConfirmButton: false,
                        timer: 1200
                      });
                    }
                    console.error(err)
                  });
              });
            } else {
              this.bookingProvider.bookingTransactionSingle(store, time, cal[0].id, cal[0], false, false, true).then(res => {
                this.tableProvider.setTableBusy(this.store, this.currentTable.numberId, false).then(res => {
                  this.tableProvider.registerTableOpening(this.store, tableOpening).then((res) => {
                    this.registerTableOpeningFam(tableOpening);
                  });
                },
                  err => {
                    let miss = this.bookingProvider.getMissing();
                    this.bookingProvider.bookingTransactionSingle(store, time, cal[0].id, cal[0], false, false, false);
                    this.showErrorSwal('No se pudo abrir la mesa', "La mesa ha sido ocupada lo sentimos!", "error");
                    this.loader.dismiss();
                  });
              });
            }
          }
        });
      });
    });
  }
  // shows resto details
  openTable(store) {
    if (this.currentTable) {
      if (!this.currentTable.numberId || !this.customerNumber) {
        this.openTableClicked = false;
        this.showErrorSwal('Atención', 'Ingrese su mesa y cantidad de personas', "Warning");
        this.loader.dismiss();
        return;
      } else if (this.currentTable.numberId <= 0 || this.currentTable.numberId > this.store.tables.length) {
        this.openTableClicked = false;
        this.showErrorSwal('Mesa Inválida', 'Su numero de mesa es inválido. Verifique el numero indicado en la mesa.', "Warning");
        this.loader.dismiss();
        return;
      }
    } else if (!this.currentTable.numberId && !this.customerNumber) {
      this.openTableClicked = false;
      this.showErrorSwal('Atención', 'Ingrese su mesa y cantidad de personas', "Warning");
      this.loader.dismiss();
      return;
    }
    this.generalProvider.getServerTime().then(time => {
      let date = moment(time, 'YYYY-MM-DD HH:mm');
      let day = date.date();
      let month = date.month() + 1;
      this.bookingProvider.getBookingCalendarForDay(store.id, day, month, this.currentTable.capacity).then(cal => {
        if (cal[0]) {
          this.bookingProvider.getNextDayCalendar(cal[0], time).then(cal2 => {
            let fits = this.bookingProvider.getIfTimeFits(store, date.format("HH:mm"), cal[0], cal2[0], false, true);
            if (fits) {
              this.generalProvider.getServerTime().then(time => {
                let now = moment(time, 'YYYY-MM-DD HH:mm');
                let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
                let tableOpening = new TableOpening();
                tableOpening.userId = this.userId;
                tableOpening.userName = this.user.name;
                tableOpening.storeId = store.id;
                tableOpening.bookingId = '';
                tableOpening.tableNumber = this.currentTable.numberId;
                tableOpening.tableCapacity = this.currentTable.capacity;
                tableOpening.guestQuantity = this.currentTable.capacity;
                tableOpening.bookingObservations = this.customberObservations;
                tableOpening.closed = false;
                tableOpening.openedAt = createdAt;
                tableOpening.orders = [];
                tableOpening.totalToPay = 0;
                try {
                  if (store.softIntegration) {
                    this.bookingCalendarTransaction(store, date.format("HH:mm"), tableOpening);
                  } else {
                    console.log("Open table without Dely");
                    this.tableProvider.setTableBusy(this.store, this.currentTable.numberId, false).then(res => {
                      this.tableProvider.registerTableOpening(this.store, tableOpening).then((res) => {
                        this.registerTableOpeningFam(tableOpening);
                      });
                    },
                      err => {
                        this.showErrorSwal('No se pudo abrir la mesa', "La mesa ha sido ocupada lo sentimos!", "error");
                        this.loader.dismiss();
                      });
                  }
                } catch (err) {
                  this.showErrorSwal('No se pudo abrir la mesa', err, "error");
                  this.loader.dismiss();
                }
              });
            } else {
              this.showErrorSwal('Hay una reserva proxima a la hora, no se puede abrir la mesa', null, "error");
              this.loader.dismiss();
            }
          });
        } else {
          this.showErrorSwal('Lo sentimos, tenemos problemas tecnicos', null, "error");
          this.loader.dismiss();
        }
      });
    });
  }

  showErrorSwal(title, msg, type) {
    Swal({
      title: title,
      html: msg,
      type: type,
      showConfirmButton: true,
    });
  }

  checkAvaliableTabelSize(customerNumber) {
    this.freeTables = this.storeProvider.getFreeTablesComplete(this.store);
    this.sortTables();
  }

  sortTables() {
    this.freeTables.sort((n1, n2) => {
      if (n2.capacity < this.customerNumber && n1.capacity >= this.customerNumber) { return -1; }
      if (n2.capacity >= this.customerNumber && n1.capacity < this.customerNumber) { return 1; }
      return Math.abs(this.customerNumber - n1.capacity) - Math.abs(this.customerNumber - n2.capacity);
    });
  }

  registerTableOpeningFam(tableOpening) {
    this.tableProvider.registerTableOpeningFamily(this.store, tableOpening, null).then(res => {
      this.tableProvider.returnTableFamByHost(this.userId).take(1).subscribe(f => {
        this.tableProvider.updateCurrentFamily(f[0].id);
        this.tableProvider.setId(f[0].id);
        this.tableProvider.setCurrentTableOpeningFamily(f[0]);
        this.events.publish('FoundTableFamily', f[0]);
        this.storeProvider.updateTableNotification(this.store, this.currentTable.numberId);
      });
    });
  }
}
