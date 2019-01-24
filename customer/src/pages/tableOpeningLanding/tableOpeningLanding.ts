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
              public tableProvider: TableProvider, public storeProvider: StoreProvider) {
                this.store = this.navParasm.get('store');
                this.tableNumber = this.navParasm.get('table');
                this.tableOpened = this.navParasm.get('tableOpening');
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
                  orderProvider.getServedOrdersForTable(this.tableOpened).subscribe(ordersToPay => this.ordersToPay = ordersToPay);
                }
                this.cart = this.cartProvider.get();
                cartProvider.emptyCart();
                for  (let i = 0; i < this.cart.stores.length ; i++){
                  this.cart.stores[i].subTotal = 0;
                }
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
    let prompt = this.alertController.create({
      title: 'Solicitud Mozo',
      message: "Enviarémos un mozo a su mesa!",
      buttons: [
        {
          text: 'OK',
          handler: data => {
            console.log('OK clicked');
          }
        }
      ]
    });

    prompt.present();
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
      this.nav.push(CloseTableCheckoutPage, {store: this.store, tableOpening: this.tableOpened});
    });
    // let alert = this.alertController.create({
    //   title: 'Cierre de Mesa',
    //   subTitle: 'Seguro de cerrar tu mesa?',
    //   buttons: [
    //     {
    //       text: 'Cancelar',
    //       handler: data => {
    //         console.log('Cancel clicked');
    //       }
    //     },
    //     {
    //       text: 'Cerrar',
    //       handler: data => {
    //           this.nav.push(CloseTableCheckoutPage, {store: this.store, tableOpening: this.tableOpened});
    //
    //       }
    //     }
    //   ]
    // });
    //
    // alert.present();
  }
}
