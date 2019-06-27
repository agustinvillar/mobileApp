import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { OrderProvider } from "../../providers/order/order";
import { Order } from "../../models/order";
import { Cart } from '../../models/cart';
import { CartProvider } from '../../providers/cart/cart';
import { CartPage } from '../cart/cart';
import { HomePage } from '../home/home';
import Swal from 'sweetalert2'

/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-orders',
  templateUrl: 'orders.html',
})
export class OrdersPage {
  cart: Cart;
  public orders: Array<Order>;

  constructor(public nav: NavController, public orderProvider: OrderProvider, public cartProvider: CartProvider) {
    // get list orders from firebase
    this.cart = this.cartProvider.get();
    if(this.cart.total > 0){
      Swal({
        title: '<strong>Tiene ordenes pendientes</strong>',
        type: 'info',
        html:'Debe completar las ordenes antes de salir de la pagina'+
        '<br><br><div class="swalButtonContainer"><button id="btnSubNotiCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Salir' + '</button>' +
        '<button id="btnSubNotiOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Ver mis ordenes' + '</button><br></div>',
        showCancelButton: false,
        showConfirmButton: false,
        allowOutsideClick: false,
        allowEscapeKey: false,
      });
      let btn = document.getElementById("btnSubNotiOk");
      btn.addEventListener("click", (e:Event) => {
        this.nav.push(CartPage).then(cart =>{
          this.cartProvider.get();
        })
        Swal.close();
      });
      let btn2 = document.getElementById("btnSubNotiCancel");
      btn2.addEventListener("click", (e:Event) =>{
        this.cartProvider.emptyCart();
        this.nav.setRoot(HomePage);
        Swal.close();
      });
    }
    orderProvider.all().subscribe(orders => this.orders = orders);
  }
}
