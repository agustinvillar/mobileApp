import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, Loading, LoadingController } from 'ionic-angular';
import { BarcodeScanner } from '@ionic-native/barcode-scanner';
import { TableProvider } from '../../providers/table/table';
import Swal from 'sweetalert2';
import { StoreProvider } from '../../providers/store/store';
import { GeneralProvider } from '../../providers/API/general/general';
import moment from 'moment';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { CartProvider } from '../../providers/cart/cart';
import { Cart } from '../../models/cart';
import { HomePage } from '../home/home';
import { Store } from '../../models/store';
import { CartPage } from '../cart/cart';
import { TableOpening } from '../../models/tableOpening';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { Table } from '../../models/table';
import { Bookings } from '../../models/bookings';
import { BookingProvider } from '../../providers/booking/booking';

/**
 * Generated class for the AdministratebookPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-administratebook',
  templateUrl: 'administratebook.html',
})
export class AdministratebookPage {

  clickedScanCode = false;
  tableCode: string;
  freeTables: any;
  userId: string;
  user: User;
  customerNumber: any;
  myDate: any;
  tableOpenClicked: boolean;
  customberObservations: string = "";
  loader: Loading;
  openTableClicked: boolean;
  currentTable: any;
  st: Store;
  table: Table;
  simpleColumns: any;
  store: Store;
  isOpen: boolean = true;
  booking: Bookings;
  openText: string;
  cart: Cart;
  testingEnvironment: boolean;

  constructor(public navParams: NavParams, public barcodeScanner: BarcodeScanner,
    public tableProvider: TableProvider, public storeProvider: StoreProvider, public generalProvider: GeneralProvider,
    public commonCodeProvider: CommonCodeProvider, public cartProvider: CartProvider, public nav: NavController, 
    public loadingCtrl: LoadingController, public userProvider: UserProvider,
    public bookingProvider: BookingProvider) {

    this.userId = tableProvider.getUserId();
    this.user = this.userProvider.getCurrentUser();
    this.currentTable = this.table;
    this.st = navParams.get('Store');
    this.table = this.navParams.get('table');
    this.booking = navParams.get('Booking');
    this.customerNumber = this.booking.guestQuantity;
    console.log('bokaso pederazo treee', this.booking);
    storeProvider.getStoreById(this.st.id).then(stor =>{
      this.store = stor
      this.updateTables()
    });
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

  }

  scanQR(){
    if (!this.clickedScanCode) {
      this.clickedScanCode = true;
    }
    this.barcodeScanner.scan().then(barcodeData => {
      if (barcodeData.text) {
        this.tableProvider.getTableByQRCode(barcodeData.text);
      } else {
        Swal({
          type: 'warning',
          title: '¡Código Inválido!',
          text: 'Intenta nuevamente.',
          showConfirmButton: true,
        });
      }
    });
  }

  updateTables() {
    this.freeTables = this.storeProvider.getFreeTablesComplete(this.store);
  }

  loadChecks() {
    this.checkIfItsEditing(this.store);
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      this.openTableClicked = false;
      let result = this.commonCodeProvider.storeIsOpen(this.store, time);
      this.isOpen = this.isOpen = result!=false;
      this.openText = this.isOpen?result.toString():"";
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

  checkCart(store, table) {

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
        this.generalProvider.getServerTime().then(time => {
          this.generalProvider.getServerIncremental().then(incremental => {
            this.booking.stayConfirmed = true;
            this.bookingProvider.update(this.booking);
            console.log(this.booking.stayConfirmed);
            this.openTable(store, time, incremental, table);
          });
        });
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
      this.generalProvider.getServerTime().then(time => {
        this.generalProvider.getServerIncremental().then(incremental => {
          this.openTable(store, time, incremental, table);
        });
      });
    }
  }

  openTable(store, time, incremental, table){
    table = this.currentTable;
    console.log('table tablita tablon', table);
    if (this.currentTable) {
      console.log('aca sesupone que entra ixiii');
      if (!this.currentTable.numberId || !this.customerNumber) {
        this.openTableClicked = false;
        this.showErrorSwal('Atención', 'Ingrese su mesa y cantidad de personas', "warning");
        this.loader.dismiss();
        return;
      } else if (this.currentTable.numberId <= 0 || this.currentTable.numberId > this.store.tables.length) {
        this.openTableClicked = false;
        this.showErrorSwal('Mesa Inválida', 'Su numero de mesa es inválido. Verifique el numero indicado en la mesa.', "warning");
        this.loader.dismiss();
        return;
      }
    } else {
      this.openTableClicked = false;
      this.showErrorSwal('Atención', 'Ingrese su mesa y cantidad de personas', "warning");
      this.loader.dismiss();
      return;
    }
    let date = moment(time, 'YYYY-MM-DD HH:mm');

    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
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
    this.booking.stayConfirmed = true;
    this.bookingProvider.update(this.booking);
      this.generalProvider.getServerTime().then(time => {
        this.generalProvider.getServerIncremental().then(incremental => {
          this.tableProvider.registerTableOpeningAndFamily(tableOpening,store, time, incremental).then(suc => {
            this.loader.dismiss();
          },err => {
            this.loader.dismiss();
            this.booking.stayConfirmed = false;
            this.bookingProvider.update(this.booking);
            this.showErrorSwal(err, null, "error");
            this.loader.dismiss();
            console.log("thro wer", err);
          })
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


}
