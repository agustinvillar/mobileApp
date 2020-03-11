import { Component } from '@angular/core';
import { NavController, NavParams, Events, LoadingController, Loading, MenuController, Platform } from 'ionic-angular';
import { TableProvider } from "../../providers/table/table";
import { StoreProvider } from "../../providers/store/store";
import { CartProvider } from "../../providers/cart/cart";
import { Cart } from "../../models/cart";
import { CartPage } from "../cart/cart";
import { TableOpening } from "../../models/tableOpening";
import { CommonCodeProvider } from "../../providers/commonCode/commonCode";
import Swal from 'sweetalert2'
import moment from 'moment';
import { Table } from '../../models/table';
import { UserProvider } from '../../providers/user/user';
import { HomePage } from '../home/home';
import { User } from '../../models/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { Subscription } from 'rxjs';


@Component({
  selector: 'page-tableOpening',
  templateUrl: 'tableOpening.html'

})
export class TableOpeningPage {
  userId: string;
  user: User;
  currentTable: Table;
  tableId: number;
  customerNumber: any;
  cart: Cart;
  // working days
  table: Table;
  myDate: any;
  store: any;
  isOpen: boolean = true;
  customerObservations: string = "";
  freeTables: Array<Table> = [];
  tableOpening: TableOpening;
  tableOpenClicked: boolean;
  openTableClicked: boolean;
  openText: string;
  loader: Loading;
  testingEnvironment: boolean;
  distanceFromUser: any;
  subscription:Subscription;
  availableCustomers: Object[] = [];
  availableTables: Object[] = [];
  MAX_CUSTOMERS: number = 10;

  constructor(public nav: NavController, public navParams: NavParams, public tableProvider: TableProvider,
    public storeProvider: StoreProvider, public userProvider: UserProvider, public cartProvider: CartProvider,
    public commonCodeProvider: CommonCodeProvider, public events: Events,
    public loadingCtrl: LoadingController, private generalProvider: GeneralProvider, public settingsProvider: SettingsProvider,
    public menuCtrl: MenuController, public platform: Platform) {

    this.userId = tableProvider.getUserId();
    this.user = this.userProvider.getCurrentUser();
    this.store = this.navParams.get('store');
    this.table = this.navParams.get('table');
    let distance = this.store.distanceFromUser;
    this.distanceFromUser = Math.round(distance * 100 + Number.EPSILON) / 100;
    this.currentTable = this.table;
    if (this.currentTable) {
      this.tableId = this.currentTable.numberId;
    }
    this.customerNumber = 2;
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();
    this.initAvailableCustomers();
    this.initAvailableTables();
    this.loadChecks();

    this.storeProvider.storesSubject.subscribe(res=>{
      let restoExist = res.find(sto =>{
        return sto.id == this.store.id;
      })
      if(restoExist && !restoExist.isEditing){
        this.store = restoExist; 
        this.loadChecks();
      }
    });
  }

  ionViewWillLeave(){
    this.subscription.unsubscribe();
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      this.nav.pop();
    })
    this.menuCtrl.enable(false);
  }

  initAvailableCustomers() {
    let customers = [];
    for (let i = 1; i <= this.MAX_CUSTOMERS; i++) {
      customers.push({text: i.toString(), value: i.toString()})
    }
    this.availableCustomers.push({name: 'customers', options: customers}) ;
  }
  initAvailableTables() {
    this.availableTables = [];
    this.currentTable = null;
    this.tableId = null;

    this.freeTables = this.storeProvider.getFreeTablesComplete(this.store);
    let tables = [];
    this.freeTables.forEach(table => {
      tables.push({
        text: 'Mesa Nro ' + table.numberId + ' - ' + table.capacity + ' persona/s', 
        value: table.numberId
      })
    });
    this.availableTables.push({name: 'tables', options: tables});
  }

  // necesario porque el plugin de multi-picker solo se puede usar con strings
  setTable() {
    this.freeTables.forEach(table => {
      if (table.numberId == this.tableId) { this.currentTable = table; }
    })  
  }

  loadChecks() {
    this.checkIfItsEditing(this.store);
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      this.openTableClicked = false;
      let result = this.commonCodeProvider.storeIsOpen(this.store, time);
      this.isOpen = this.isOpen = result.status!=false;
      this.openText = result.text;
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
        this.generalProvider.getServerTime().then(time => {
          this.generalProvider.getServerIncremental().then(incremental => {
            this.openTable(store, time, incremental);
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
          this.openTable(store, time, incremental);
        });
      });
    }
  }

  openTable(store, time, incremental){
    if (this.currentTable) {
      if (!this.currentTable.numberId || !this.customerNumber) {
        this.openTableClicked = false;
        this.showErrorSwal('Atención', 'Ingrese su mesa y cantidad de personas', "warning");
        this.loader.dismiss();
        return;
      } else if (this.currentTable.numberId <= 0 || this.currentTable.numberId > this.store.tables.length) {
        this.openTableClicked = false;
        this.showErrorSwal('Mesa Inválida', 'Su número de mesa es inválido. Verifique el número indicado en la mesa.', "warning");
        this.loader.dismiss();
        return;
      }
    } else {
      this.openTableClicked = false;
      this.showErrorSwal('Atención', 'Ingrese su mesa y cantidad de personas', "warning");
      this.loader.dismiss();
      return;
    }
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
    tableOpening.bookingObservations = this.customerObservations;
    tableOpening.closed = false;
    tableOpening.openedAt = createdAt;
    tableOpening.orders = [];
    tableOpening.totalToPay = 0;
      this.generalProvider.getServerTime().then(time => {
        this.generalProvider.getServerIncremental().then(incremental => {
          this.tableProvider.registerTableOpeningAndFamily(tableOpening,store, time, incremental,null, null).then(suc => {
            this.loader.dismiss();
          },err => {
            this.loader.dismiss();
            this.showErrorSwal(err, null, "error"); 
          })
        });
      });
  }

  // shows resto details

  showErrorSwal(title, msg, type) {
    Swal({
      title: title,
      html: msg,
      type: type,
      showConfirmButton: true,
    });
  }

  checkAvailableTableSize() {
    this.initAvailableTables();
    this.sortTables();
  }

  sortTables() {
    this.freeTables.sort((n1, n2) => {
      if (n2.capacity < this.customerNumber && n1.capacity >= this.customerNumber) { return -1; }
      if (n2.capacity >= this.customerNumber && n1.capacity < this.customerNumber) { return 1; }
      return Math.abs(this.customerNumber - n1.capacity) - Math.abs(this.customerNumber - n2.capacity);
    });
  }
}
