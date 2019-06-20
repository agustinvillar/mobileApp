import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { TableOpeningLandingPage } from "../tableOpeningLanding/tableOpeningLanding";
import { Cart } from "../../models/cart";
import { Store } from "../../models/store";
import { Extra } from "../../models/extra";
import { TableOpening } from "../../models/tableOpening";
import { TableProvider } from "../../providers/table/table";
import { OrderProvider } from "../../providers/order/order";
import { CartProvider } from "../../providers/cart/cart";
import Swal from 'sweetalert2'
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
declare let swal: any;

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-checkout',
  templateUrl: 'checkout.html'
})
export class CheckoutPage {
  cart: Cart;
  isEditing = false;
  address: any;
  tableOpening: TableOpening;
  guestComment: any;
  store: Store;
  orderTotal : number;
  showCurrentTotal:number;
  extrasTotal: number;
  extrasSeleccionados?:Array<Extra>;
  tableOpeningFamily: TableOpeningFamily;

  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public orderProvider: OrderProvider, public tableProvider: TableProvider,public cartProvider:CartProvider) {
    this.cart = navParasm.get('cart');
    this.store = navParasm.get('store');
    this.orderTotal = navParasm.get('orderTotal');
    this.tableOpening = navParasm.get('tableOpening');
    this.tableOpeningFamily = this.navParasm.get('tableOpeningFamily');
    this.isEditing = true;
    if(!this.tableOpening.extras){
      this.tableOpening.extras = new Array<Extra>();
    }
    this.showCurrentTotal = this.cart.total;
  }

  // edit address
  editAddress() {
    let prompt = this.alertController.create({
      title: 'Address',
      message: "",
      inputs: [
        {
          name: 'address',
          value: ''
        },
      ],
      buttons: [
        {
          text: 'Cancel',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Save',
          handler: data => {
            console.log('Saved clicked');
          }
        }
      ]
    });

    prompt.present();
  }

  // place order button click
  buy() {
    // need to validate the address
    let totalToPay = 0;
    if (this.tableOpening.tableNumber < 0|| this.tableOpening.tableNumber == null) {
      // show alert
      let alert = this.alertController.create({
        title: 'Info',
        subTitle: 'Ingrese la mesa utilizada',
        buttons: ['OK']
      });
      alert.present();
      return false;
    }
    if(this.extrasSeleccionados){
      for(let extra of this.extrasSeleccionados){
        this.tableOpening.extras.push(extra);
        this.cart.total +=  Number(extra.price);
        totalToPay +=  Number(extra.price);
      }
    }
    try{ 
      this.address = ""+this.tableOpening.tableNumber;
      totalToPay += Number(this.cart.total);
      this.orderProvider.add(this.cart.stores, this.address, this.tableOpening.id, undefined);
      this.tableProvider.setTableOpeningAddTotalToPay(this.tableOpening, totalToPay);
    }catch(err){
      console.log("mi error al agregar orden", err);
    }
    Swal({
      type: 'success',
      title: 'Tu pedido fue realizado!',
      html: '<p style="text-align: center;"><strong>Tu pedido ha sido creado y esta a la espera de confirmaci&oacute;n del restaurante!</strong></p>'+
		'<p style="text-align: center;">Podras ver los cambios de estado de tu pedido bajo la seccion de Tus Ordenenes. De todas formas, te enviaremos notificaciones cuando el estado sea actualizado.&nbsp;</p>'+
		'<p style="text-align: center;">Recuerda que siempre puedes pedir asistencia de un mozo!</p>',
      showConfirmButton: true,
      confirmButtonColor: '#4abdac',
      confirmButtonText: 'OK',
    }).then((result) => {
      console.log('Limpio el carrito');
       this.cartProvider.emptyCart();
      // back to home page
      console.log('redirijo al landing');
      this.nav.setRoot(TableOpeningLandingPage, {store: this.store, tableOpening: this.tableOpening, tableOpeningFamily:this.tableOpeningFamily});
      // this.nav.setRoot(CheckoutLandingPage, {cart: this.cart, store: this.store, tableOpening: this.tableOpening});
    });

    // show alert
    // let alert = this.alertController.create({
    //   title: 'Listo',
    //   subTitle: 'Tu pedido fue realizado!',
    //   buttons: [
    //     {
    //       text: 'OK',
    //       handler: data => {
    //         // clear cart
    //         console.log('Limpio el carrito');
    //          this.cartProvider.emptyCart();
    //         // back to home page
    //         console.log('redirijo al landing');
    //         this.nav.setRoot(CheckoutLandingPage, {cart: this.cart, store: this.store, tableOpening: this.tableOpening});
    //       }
    //     }
    //   ]
    // });
    //
    // alert.present();
  }

  seleccioneExtras(){
    this.extrasTotal = 0;
    for(let extra of this.extrasSeleccionados){
      this.extrasTotal += Number(extra.price);
    }
    this.showCurrentTotal = this.cart.total+this.extrasTotal;
  }

  // enable editing info
  enableEditing() {
    this.isEditing = true;
  }
}
