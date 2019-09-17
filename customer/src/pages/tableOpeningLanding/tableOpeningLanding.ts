import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, Events, LoadingController } from 'ionic-angular';
import { HomePage } from "../home/home";
import { CartPage } from "../cart/cart";
import { CategoriesPage } from "../categories/categories";
import { CloseTableCheckoutPage } from "../closeTableCheckout/closeTableCheckout";
import { OrderProvider } from "../../providers/order/order";
import { StoreProvider } from "../../providers/store/store";
import { TableProvider } from "../../providers/table/table";
import { UserProvider } from "../../providers/user/user";
import { User } from "../../models/user";
import { Cart } from "../../models/cart";
import { TableOpening } from "../../models/tableOpening";
import { Order } from "../../models/order";
import { ToastController } from 'ionic-angular';
import Swal from 'sweetalert2'
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { ShareTablePage } from '../shareTable/shareTable';
import { CloseTablePage } from '../closeTable/closeTable';
import { CartProvider } from '../../providers/cart/cart';
import { ModalGuestsPage } from '../modalGuests/modalGuests';
import { BookingProvider } from '../../providers/booking/booking';
import moment from 'moment';
declare let swal: any;


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-tableOpeningLanding',
  templateUrl: 'tableOpeningLanding.html'
})
export class TableOpeningLandingPage {
  cart: Cart;
  user: User;
  isEditing = false;
  address: any;
  store: any;
  tableNumber: any;
  host:boolean;
  firstLoad:boolean;
  tableOpened : TableOpening;
  tableOpeningsHost: Array<TableOpening>;
  ordersToPay: Array<Order>;
  tableOpeningFamily: TableOpeningFamily;
  countNotServed:number;
  countTotalOrders:number;
  currentFamilyPeopleCount:number;
  loading:any;


  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public orderProvider: OrderProvider, public cartProvider: CartProvider, public userProvider: UserProvider,
              public tableProvider: TableProvider,public events: Events, 
              public storeProvider: StoreProvider, public toastCtrl: ToastController
              ,public loadingCtrl: LoadingController, public bookingProvider:BookingProvider) {

                this.store = this.navParasm.get('store');             
                this.tableOpened = this.navParasm.get('tableOpening');
                this.user = userProvider.getCurrentUser();
                this.user.hasTableOpened = true;
                this.firstLoad = true;
                this.host =false;
                userProvider.update(this.user);
                this.loading = this.loadingCtrl.create({
                  content: 'Cargando Mesa...'
                });
                this.loading.present();
            
            
                this.tableOpeningFamily=tableProvider.getCurrentTableOpeningFamily();
                if(this.loading !=null){
                  this.loading.dismiss();
                  this.loading = null;
                }
                if(this.tableOpeningFamily && this.tableOpeningFamily!=null){
                  this.evaluateTableFamilyAndSubscribeOrders();
                }else{
                    tableProvider.getTableFamilyOpenFromUser();
                    events.subscribe('FoundTableFamily', (tableFamily) => {
                      if(tableFamily && tableFamily!=null){
                        this.tableOpeningFamily = tableFamily;
                        this.evaluateTableFamilyAndSubscribeOrders();
                        this.orderProvider.getOrdersForTable(this.tableOpened).subscribe(ordersToPay => this.tableOpened.orders= ordersToPay);
                        this.events.unsubscribe('FoundTableFamily');
                      }else{
                        this.nav.setRoot(HomePage);
                      }
                  });
                }
  }

  evaluateTableFamilyAndSubscribeOrders(){
    this.tableProvider.subscribeToCurrentTableOpeningFamily().subscribe( res =>{
      if(res){
        this.tableOpeningFamily=res;
        this.host = this.tableOpeningFamily.hostUserId == this.tableOpened.userId;
        if(this.host && this.tableOpeningFamily.newUser){
          this.tableOpeningFamily.newUser = false;
          this.tableProvider.updateTableOpeningFamily(this.tableOpeningFamily);
          Swal({
            title: '¡Nuevo invitado en tu mesa!',
            type: 'info',
            showCloseButton: true,
            focusConfirm: false,
            confirmButtonText:'OK',
            confirmButtonColor: '#f14c13',
          });
        }
       
      }
      this.firstLoad = false;
    });
  }

  shareTableQR(){
    this.nav.push(ShareTablePage, {store: this.store});

  }

  goToCart(){
    if (this.store == undefined || this.store == null)
    {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.nav.push(CartPage,{store: this.store, isTakeAway: false});
  }

  mozo(){
    this.tableProvider.askForWaiter(this.tableOpeningFamily);
    Swal({
    title: 'Solicitud de Mozo',
    type: 'info',
    html:"¡Enviarémos un mozo a tu mesa!",
    showCloseButton: true,
    focusConfirm: false,
    confirmButtonText:'OK',
    confirmButtonColor: '#f14c13',
  });
  }

  editOrder(store){

    if (this.store == undefined || this.store == null)
    {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.nav.push(CategoriesPage, {store: this.store, isTakeAway: false, tableOpeningFamily: this.tableOpeningFamily});
  }

  seeGuests(){
    this.nav.push(ModalGuestsPage, {tableOpeningFamily: this.tableOpeningFamily});
  }

  closeTable(){
    
    this.countNotServed = 0;
    this.countTotalOrders = 0;
    if (this.store == undefined || this.store == null)
    {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.tableProvider.getCurrentTableOpeningById(this.tableOpened.id).take(1).subscribe(to => {
      this.tableOpened = to;
      this.checkIfPendingOrders(this.tableOpened);
      this.events.subscribe("loadedOrdersReadyToClose", () => {
        if(this.countNotServed>0){
          Swal({
            type: 'warning',
            title:'Alguno de sus pedidos no ha sido servidos aún!',
            html:'Si continua se cancelara'+
              '<br><br><div class="swalButtonContainer"><button id="btncheckCartCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
              '<button id="btncheckCartOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Continuar' + '</button><br></div>',
              showCancelButton: false,
              showConfirmButton: false
            });
            let btn = document.getElementById("btncheckCartOk");
            btn.addEventListener("click", (e:Event) => {
              Swal.close();
              if(this.countTotalOrders!=this.countNotServed){
                this.presentCloseTableQuestionSwal();
               }else{
                this.presentNoConsumptionSwal(true);
               }
            });
            let btn2 = document.getElementById("btncheckCartCancel");
            btn2.addEventListener("click", (e:Event) =>  {
              Swal.close();
            });
          
        }else{
          if(this.countTotalOrders){
           this.presentCloseTableQuestionSwal();
          }else{
           this.presentNoConsumptionSwal(false);
          }
        }
        this.events.unsubscribe("loadedOrdersReadyToClose");
      });
    })
  }
checkIfPendingOrders(tableOpening:TableOpening){
    this.orderProvider.getOrdersForTable(tableOpening).take(1).subscribe((orders)=> {
      tableOpening.orders = orders;
      if(orders && orders.length>0){
        for(let i = 0; i < tableOpening.orders.length; i++){
          if(tableOpening.orders[i].status!="servido"){
            this.countNotServed++;
          }
          this.countTotalOrders++;
          if(i ==tableOpening.orders.length-1){
            this.events.publish("loadedOrdersReadyToClose");
          }
        }
      }else{
        this.events.publish("loadedOrdersReadyToClose");
      }
    });
  }

  presentCloseTableQuestionSwal(){
    Swal({
      type: 'question',
      title: 'Cierre de Mesa',
      html: '¿Seguro de cerrar tu mesa?',
      showCancelButton: true,
      showConfirmButton: true,
      reverseButtons: true,
      cancelButtonText: 'Cancelar',
      cancelButtonColor: '#f14c13',
      confirmButtonColor: '#4abdac',
      confirmButtonText: 'Cerrar Mesa',
    }).then((result) => {
      if(result.value){
        this.cancelPendingOrders();
        this.cancelIntervalsForOpening();
        this.nav.setRoot(CloseTableCheckoutPage, {store: this.store, tableOpening: this.tableOpened, tableFamily:this.tableOpeningFamily});
      }
    });
  }

  async cancelPendingOrders(){
    for (let order of this.tableOpened.orders) {
      if(order.status!="servido") {
        this.tableOpened.totalToPay -= order.total;
        await this.orderProvider.updateStatus(order.id, "cancelado");
      }
    }
    this.tableProvider.setTableOpeningTotalToPay(this.tableOpened, 0);
  }

  presentNoConsumptionSwal(orders){
    Swal({
      type: 'question',
      title: 'Cierre de Mesa',
      html: 'No se ha consumido nada, la mesa se cerrará automaticamente '+
      '<br><br><div class="swalButtonContainer"><button id="btnNoConsumptionCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
      '<button id="btnNoConsumptionOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Cerrar Mesa' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
      cancelButtonText: 'Cancelar',
      cancelButtonColor: '#f14c13',
      confirmButtonColor: '#4abdac',
      confirmButtonText: 'Cerrar Mesa',
    });

    let btn = document.getElementById("btnNoConsumptionOk");
    btn.addEventListener("click", (e:Event) => {
      Swal.close();
      if(orders){
        this.closeTableWithOutOrders(true);
      }else{
        this.closeTableWithOutOrders(false);
      }
    });
    let btn2 = document.getElementById("btnNoConsumptionCancel");
    btn2.addEventListener("click", (e:Event) =>  Swal.close());
  }
    presentCloseTableConfirmation(){
      let toast = this.toastCtrl.create({
      message: "¡La mesa ha sido cerrada!",
      duration: 2000,
      closeButtonText: "X"
    });
    toast.present();
    }

    closeTableWithOutOrders(orders){
    this.user.hasTableOpened = false;
          this.userProvider.update(this.user)
      .then((res) => {
            this.cartProvider.clearCart();
        })
        .then((res) => {
              this.tableProvider.closeTableOpening(this.tableOpened,this.store);
          })
          .then((res) => {
                this.presentCloseTableConfirmation();
                if(orders){
                  this.cancelPendingOrders();
                }
                this.cancelIntervalsForOpening();
                this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: null, consumption:false})
            })
          .catch((err) => {
                console.log(err.message); // something bad happened
            });
  }

  cancelIntervalsForOpening(){
    let date = moment();
    let day = date.date();
    let month = date.month()+1;
    this.bookingProvider.getBookingCalendarForDay(this.store.id, day, month, this.tableOpened.guestQuantity).take(1).subscribe(cal => {
      this.bookingProvider.getNextDayCalendar(cal[0]).take(1).subscribe(cal2 => {
        if (this.bookingProvider.getIfTimeFits(this.store, moment(this.tableOpened.openedAt, 'DD-MM-YYYY HH:mm').format("HH:mm"), cal[0], cal2[0],false,false)) {
          if (this.bookingProvider.getTimeFitsSplit()){
            let miss = this.bookingProvider.getMissing();
            this.bookingProvider.bookingTransactionSingle(this.store,moment(this.tableOpened.openedAt, 'DD-MM-YYYY HH:mm').format("HH:mm"),cal[0].id, cal[0], cal2[0],false,false);
            this.bookingProvider.bookingTransactionSingle(this.store, moment(this.tableOpened.openedAt, 'DD-MM-YYYY HH:mm').format("HH:mm"),cal2[0].id, cal[0], cal2[0],miss,false);
          }else{
            this.bookingProvider.bookingTransactionSingle(this.store, moment(this.tableOpened.openedAt, 'DD-MM-YYYY HH:mm').format("HH:mm"),cal[0].id, cal[0], false,false,false);
          }
        }
      });
    });
  }
}
