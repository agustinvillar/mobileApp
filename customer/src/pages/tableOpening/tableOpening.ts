import { Component, ViewChild } from '@angular/core';
import { NavController, NavParams, AlertController, Events, LoadingController, Loading, MenuController, Platform, Select } from 'ionic-angular';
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
import { AngularFirestore } from 'angularfire2/firestore';
import { User } from '../../models/user';
import { BookingProvider } from '../../providers/booking/booking';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { Subscription } from 'rxjs';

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
  @ViewChild('selectTable') select: Select;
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
  distanceFromUser: any;
  subscription:Subscription;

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
    this.customerNumber = 2;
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

    this.subscription = this.storeProvider.storesSubject.subscribe(res=>{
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
    if(this.subscription){
      this.subscription.unsubscribe();
    }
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
  getBackAction(){
    this.platform.registerBackButtonAction(()=>{

    })
  }
  ionViewDidLoad(){
    let plat = this.platform;
    let select = this.select
    let nav = this.nav;
    let selectTable = document.getElementById('selectTable') as HTMLSelectElement;
    selectTable.addEventListener('click', function(){
      plat.registerBackButtonAction(()=>{
        select.close()
      });
    });
  }

  blurEvent(ev){
    if(ev){
      this.platform.registerBackButtonAction(() =>{
        this.nav.pop();
      })
    }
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
    if (store.isEditing || !store.inProduction || store.isBlocked) {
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
        this.loader.present().then(() =>{
          this.platform.registerBackButtonAction(()=>{

          })
        });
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
      this.loader.present().then(()=>{
        this.platform.registerBackButtonAction(()=>{

        });
      });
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
}
