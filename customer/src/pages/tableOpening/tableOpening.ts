import { Component, ViewChild } from '@angular/core';
import { NavController, NavParams, Events, MenuController, Platform, Select } from 'ionic-angular';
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
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';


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
  distanceFromUser: any;
  subscription: Subscription;
  availableCustomers: Object[] = [];
  availableTables: Object[] = [];
  MAX_CUSTOMERS: number = 10;
  is24Hours: boolean;
  TWENTY_FOUR_HOURS: string = "24 Horas";

  constructor(
    public nav: NavController, public navParams: NavParams, public tableProvider: TableProvider,
    public storeProvider: StoreProvider, public userProvider: UserProvider, public cartProvider: CartProvider,
    public commonCodeProvider: CommonCodeProvider, public events: Events, public loadingProvider: LoadingProvider,
    private generalProvider: GeneralProvider, public settingsProvider: SettingsProvider,
    public menuCtrl: MenuController, public platform: Platform, private swalProvider: SwalProvider
  ) {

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
    this.initAvailableCustomers();
    this.initAvailableTables();
    this.loadChecks();

    this.subscription = this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == this.store.id;
      })
      if (restoExist) {
        this.store = restoExist;
        this.loadChecks();
      }
    });
  }

  ionViewWillLeave() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      this.nav.pop();
    })
    this.menuCtrl.enable(false);
  }

  blurEvent(ev) {
    if (ev) {
      this.platform.registerBackButtonAction(() => {
        this.nav.pop();
      })
    }
  }
  initAvailableCustomers() {
    let customers = [];
    for (let i = 1; i <= this.MAX_CUSTOMERS; i++) {
      customers.push({ text: i.toString(), value: i.toString() })
    }
    this.availableCustomers.push({ name: 'customers', options: customers });
  }
  initAvailableTables() {
    this.platform.registerBackButtonAction(() => {
    })
    this.menuCtrl.enable(false);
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
    this.availableTables.push({ name: 'tables', options: tables });
  }

  handlePeopleClick(){
    this.platform.registerBackButtonAction(() => {
    })
  }

  handleCancel(){
    this.platform.registerBackButtonAction(() => {
      this.nav.pop();
    })
  }

  // necesario porque el plugin de multi-picker solo se puede usar con strings
  setTable() {
    this.platform.registerBackButtonAction(() => {
      this.nav.pop();
    })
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
      this.isOpen = this.isOpen = result.status != false;
      this.openText = result.text;
      this.is24Hours = (this.openText == this.TWENTY_FOUR_HOURS);
      this.freeTables = this.storeProvider.getFreeTablesComplete(this.store);
      this.tableOpenClicked = false;
      if (this.isOpen == false) {
        this.swalProvider.showInfo('El restaurante se encuentra cerrado', 'error');
      }
      this.cart = this.cartProvider.get();
    });
  }
  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showIsEditingError();
      this.nav.push(HomePage);
    }
  }
  //Checks if cart has pending orders and notifies the user. If user continues, cart is emptied.
  checkCart(store) {
    if (this.cartProvider.calculateItemsCount() > 0) {
      this.swalProvider.showConfirm(
        'abrir mesa',
        'btncheckCartOk',
        'volver',
        'btncheckCartCancel',
        '¿Seguro de abrir una mesa?',
        'Tiene pedidos sin finalizar en su carrito, si continua serán eliminados.',
        'warning'
      );

      let btn = document.getElementById("btncheckCartOk");
      btn.addEventListener("click", () => {
        this.cartProvider.emptyCart();
        this.loadingProvider.present('Abriendo mesa...');
        this.generalProvider.getServerTime().then(time => {
            this.openTable(store, time, this.customerObservations);
        });
        Swal.close();
      });
      let btn2 = document.getElementById("btncheckCartCancel");
      btn2.addEventListener("click", () => {
        this.commonCodeProvider.setTimeOut(function() { Swal.close(); }, 300);
        this.nav.setRoot(CartPage);
      });

    } else {
      this.loadingProvider.present('Abriendo mesa...');
      this.generalProvider.getServerTime().then(time => {
          this.openTable(store, time, this.customerObservations);
      });
    }
  }

  hideLoader() {
    this.loadingProvider.dismiss();
  }

  openTable(store, time, customerObservations) {
    if (this.currentTable) {
      if (!this.currentTable.numberId || !this.customerNumber) {
        this.openTableClicked = false;
        this.swalProvider.showInfo('Seleccione mesa y cantidad de personas', 'error');
        this.hideLoader();
        return;
      } else if (this.currentTable.numberId <= 0 || this.currentTable.numberId > this.store.tables.length) {
        this.openTableClicked = false;
        this.swalProvider.showInfo(
          'Número de mesa inválido. Verifique el número indicado en la mesa.',
          'error'
        );
        this.hideLoader();
        return;
      }
    } else {
      this.openTableClicked = false;
      this.swalProvider.showInfo('Seleccione mesa y cantidad de personas', 'error');
      this.hideLoader();
      return;
    }
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
    let tableOpening = new TableOpening();
    tableOpening.id = Date.now().toString();
    tableOpening.userId = this.userId;
    tableOpening.userName = this.user.name;
    tableOpening.storeId = store.id;
    tableOpening.tableNumber = this.currentTable.numberId;
    tableOpening.closed = false;
    tableOpening.openedAt = createdAt;
    tableOpening.orders = [];
    tableOpening.totalToPay = 0;
    this.tableProvider.registerTableOpeningAndFamily(tableOpening, null).then(suc => {
    }, err => {
      this.hideLoader();
      this.swalProvider.showInfo(err, 'La mesa ya fue ocupada');
    })
  }

  checkAvailableTableSize() {
    this.initAvailableTables();
    this.sortTables();
    this.platform.registerBackButtonAction(() => {
      this.nav.pop();
    })
  }

  sortTables() {
    this.freeTables.sort((n1, n2) => {
      if (n2.capacity < this.customerNumber && n1.capacity >= this.customerNumber) { return -1; }
      if (n2.capacity >= this.customerNumber && n1.capacity < this.customerNumber) { return 1; }
      return Math.abs(this.customerNumber - n1.capacity) - Math.abs(this.customerNumber - n2.capacity);
    });
  }
}
