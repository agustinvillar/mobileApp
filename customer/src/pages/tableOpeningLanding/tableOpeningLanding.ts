import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { CartPage } from "../cart/cart";
import { CategoriesPage } from "../categories/categories";
import { CloseTablePage } from "../closeTable/closeTable";
import { CloseTableCheckoutPage } from "../closeTableCheckout/closeTableCheckout";
import { OrderProvider } from "../../providers/order/order";
import { StoreProvider } from "../../providers/store/store";
import { TableProvider } from "../../providers/table/table";
import { CartProvider } from "../../providers/cart/cart";
import { UserProvider } from "../../providers/user/user";
import { User } from "../../models/user";
import { Cart } from "../../models/cart";
import { Store } from "../../models/store";
import { TableOpening } from "../../models/tableOpening";
import { Order } from "../../models/order";
import { ToastController } from 'ionic-angular';
import Swal from 'sweetalert2'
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
  tableOpened : TableOpening;
  ordersToPay: Array<Order>;


  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public orderProvider: OrderProvider, public cartProvider: CartProvider, public userProvider: UserProvider,
              public tableProvider: TableProvider, public storeProvider: StoreProvider, public toastCtrl: ToastController) {
                this.store = this.navParasm.get('store');
                this.tableOpened = this.navParasm.get('tableOpening');
                console.log("mi mesa",this.tableOpened);
                // tableProvider.getCurrentTableOpeningFireBase(this.tableOpened).subscribe(result=> this.tableOpened = result);
                this.user = userProvider.getCurrentUser();
                this.user.hasTableOpened = true;
                userProvider.update(this.user);
                if (this.store == undefined || this.store == null)
                {
                  this.store = storeProvider.getStoreInUse();
                }
                console.log('Estoy volviendo a abrir la pagina ');
                if (this.tableOpened == undefined || this.tableOpened == null)
                {
                  tableProvider.setCurrentTableOpening(this.tableOpened);
                }
                if (this.tableOpened.id == undefined || this.tableOpened == null){
                  this.ordersToPay = [];
                }
                else{
                  orderProvider.getOrdersForTable(this.tableOpened).subscribe(ordersToPay => this.tableOpened.orders= ordersToPay);
                }
                this.cart = this.cartProvider.get();
  }

  goToCart(){
    if (this.store == undefined || this.store == null)
    {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.nav.push(CartPage,{store: this.store, isTakeAway: false});
  }

  mozo(){
    this.tableProvider.askForWaiter(this.tableOpened);
    Swal({
    title: 'Solicitud Mozo',
    type: 'info',
    html:"Enviarémos un mozo a su mesa!",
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
    console.log(this.store)
    this.nav.push(CategoriesPage, {store: this.store, isTakeAway: false});
  }

  closeTable(){
    if (this.store == undefined || this.store == null)
    {
      this.store = this.storeProvider.getStoreInUse();
      if (this.store == undefined || this.store == null)
      {
        this.store = this.tableOpened.storeId;
      }
    }
    var notServedAmount = this.checkIfPendingOrders();
    var ordersLength = this.tableOpened.orders.length;
    console.log(notServedAmount);
    if(notServedAmount>0){
      Swal({
        type: 'warning',
        title: 'Alguno de sus pedidos no ha sido servido aun',
        showCancelButton: true,
        showConfirmButton: true,
        reverseButtons: true,
        cancelButtonText: 'Cancelar',
        cancelButtonColor: '#f14c13',
        confirmButtonColor: '#4abdac',
        confirmButtonText: 'Continuar',
      }).then((result) => {
        if(result.value){
          if(ordersLength && ordersLength!=notServedAmount){
           this.presentCloseTableQuestionSwal();
          }else{
           this.presentNoConsumptionSwal();
          }
        }
      });
    }else{
      if(ordersLength){
       this.presentCloseTableQuestionSwal();
      }else{
       this.presentNoConsumptionSwal();
      }
    }
  }
  checkIfPendingOrders(){
    var count = 0;
    for(let i = 0; i < this.tableOpened.orders.length; i++){
      if(this.tableOpened.orders[i].status!="servido"){
        count++;
      }
    }
      return count;
  }

  presentCloseTableQuestionSwal(){
    Swal({
      type: 'question',
      title: 'Cierre de Mesa',
      html: 'Seguro de cerrar tu mesa?',
      showCancelButton: true,
      showConfirmButton: true,
      reverseButtons: true,
      cancelButtonText: 'Cancelar',
      cancelButtonColor: '#f14c13',
      confirmButtonColor: '#4abdac',
      confirmButtonText: 'Cerrar Mesa',
    }).then((result) => {
      if(result.value){
        this.nav.setRoot(CloseTableCheckoutPage, {store: this.store, tableOpening: this.tableOpened});
      }
    });
  }

  presentNoConsumptionSwal(){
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
      this.closeTableWithOutOrders();
    });
    let btn2 = document.getElementById("btnNoConsumptionCancel");
    btn2.addEventListener("click", (e:Event) =>  Swal.close());
  }
    presentCloseTableConfirmation(){
      let toast = this.toastCtrl.create({
      message: "La mesa ha sido cerrada!",
      duration: 2000,
      closeButtonText: "X"
    });
    toast.present();
    }

    closeTableWithOutOrders(){
    this.user.hasTableOpened = false;
    console.log("mi mesa",this.tableOpened);
    this.tableProvider.setTableFree(this.store,this.tableOpened.tableNumber)
    .then((res) => {
          (this.userProvider.update(this.user));
      })
      .then((res) => {
            this.cartProvider.clearCart();
        })
        .then((res) => {
              this.tableProvider.closeTableOpening(this.tableOpened);
          })
          .then((res) => {
                this.presentCloseTableConfirmation();
                this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: null, consumption:false})
            })
          .catch((err) => {
                console.log(err.message); // something bad happened
            });
  }
}
