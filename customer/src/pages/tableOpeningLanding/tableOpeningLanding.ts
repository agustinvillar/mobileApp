import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { CartPage } from "../cart/cart";
import { CategoriesPage } from "../categories/categories";
import { CloseTablePage } from "../closeTable/closeTable";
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
                console.log('la apertura de mesa por parametro ', this.tableOpened);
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
  }

  goToCart(){
    this.nav.setRoot(CartPage);
  }

  mozo(){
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
    this.nav.push(CategoriesPage, {store: this.store});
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
    let alert = this.alertController.create({
      title: 'Cierre de Mesa',
      subTitle: 'Seguro de cerrar tu mesa?',
      buttons: [
        {
          text: 'Cancelar',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Cerrar',
          handler: data => {
              this.tableProvider.setTableFree(this.store,this.tableOpened.tableNumber);
              this.cartProvider.clearCart();
              console.log('voy a cerrar el opening');
              this.tableProvider.closeTableOpening(this.tableOpened);
              this.nav.setRoot(CloseTablePage, {store: this.store, tableOpening: this.tableOpened});

          }
        }
      ]
    });

    alert.present();
  }
}
