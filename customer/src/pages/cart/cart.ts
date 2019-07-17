import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { CheckoutPage } from "../checkout/checkout";
import { CheckoutTAPage } from "../checkoutTA/checkoutTA";
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { TableOpening } from "../../models/tableOpening";
import { TableProvider } from "../../providers/table/table";
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import Swal from 'sweetalert2';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-cart',
  templateUrl: 'cart.html'
})
export class CartPage {
  // cart data
  cart: Cart;
  currentTableOpening : TableOpening;
  isTakeAway: boolean = false;
  store: any;
  user: User;
  isBooking: boolean;
  bookingRef: string;

  constructor(public nav: NavController, public cartProvider: CartProvider, public tableProvider: TableProvider,
    public navParams: NavParams, public userProvider: UserProvider) {
    this.cart = this.cartProvider.get();
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.user = this.userProvider.getCurrentUser();
    this.store = this.navParams.get('store');
    this.bookingRef = this.navParams.get('bookingRef');
    this.isBooking = this.navParams.get('isBooking');
    console.log(this.bookingRef);
    console.log(this.isBooking);
    console.log(this.isTakeAway);
    if (!this.isTakeAway){
      this.currentTableOpening = tableProvider.getCurrentTableOpening();
    }
  }

  // plus quantity
  addQty(item) {
    this.cartProvider.addQty(item.id, 1, item.variations, item.size);
  }

  // minus quantity
  minusQty(item) {
    if (item.quantity < 2) {
      return ;
    }

    this.cartProvider.removeItem(item,1);
  }

  // remove item from cart
  remove(restId, index) {
    this.cartProvider.removeItem(restId, index);
  }

  // click buy button
  buy() {
    if (!this.isTakeAway){
        if(this.user.bookingDebt.active){

          Swal({
            type: 'info',
            title: 'Deuda Encontrada',
            html: 'Tiene una deuda pendiente de' + this.user.bookingDebt.debt +'$'+
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button"" class="customSwalBtnRed">' + 'Continuar' + '</button>' +
            '<button id="btnGiveOptionsCancel" type="button" role="button" class="customSwalBtnGreen" >' + 'Cancelar Orden' + '</button><br></div>',
            showCancelButton: false,
            showConfirmButton: false,
          });
          let btn = document.getElementById("btnGiveOptionsOk");
          btn.addEventListener("click", (e:Event) => {
            Swal.close();
            this.nav.push(CheckoutPage, {cart: this.cart, tableOpening: this.currentTableOpening, store: this.store, orderTotal: this.cart.total });
          });
          let btn2 = document.getElementById("btnGiveOptionsCancel");
          btn2.addEventListener("click", (e:Event) => {
            Swal.close();
          });
     
    }
    }
    if(this.isBooking){
      if(this.user.bookingDebt.active){
        Swal({
          type: 'info',
          title: 'Deuda Encontrada',
          html: 'Tiene una deuda pendiente de' + this.user.bookingDebt.debt +'$. Si continua se le cobrara el monto de la deuda.'+
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button"" class="customSwalBtnRed">' + 'Continuar' + '</button>' +
          '<button id="btnGiveOptionsCancel" type="button" role="button" class="customSwalBtnGreen" >' + 'Cancelar Orden' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnGiveOptionsOk");
        btn.addEventListener("click", (e:Event) => {
          Swal.close();
          this.nav.push(CheckoutTAPage, {cart: this.cart, store: this.store, isBooking: this.isBooking, bookingRef: this.bookingRef})
        });
        let btn2 = document.getElementById("btnGiveOptionsCancel");
        btn2.addEventListener("click", (e:Event) => {
          Swal.close();
        });
    }
  }
    if (this.isTakeAway && !this.isBooking) {
      if(this.user.bookingDebt.active){
        Swal({
          type: 'info',
          title: 'Deuda Encontrada',
          html: 'Tiene una deuda pendiente de' + this.user.bookingDebt.debt +'$'+
          '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button"" class="customSwalBtnRed">' + 'Continuar' + '</button>' +
          '<button id="btnGiveOptionsCancel" type="button" role="button" class="customSwalBtnGreen" >' + 'Cancelar Orden' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnGiveOptionsOk");
        btn.addEventListener("click", (e:Event) => {
          Swal.close();
          this.nav.push(CheckoutTAPage, {cart: this.cart, store: this.store});
        });
        let btn2 = document.getElementById("btnGiveOptionsCancel");
        btn2.addEventListener("click", (e:Event) => {
          Swal.close();
        });
    }
    }
  }

  purgeCart(){
    this.cartProvider.clearCart();
  }

  emptyCart(){
    this.cartProvider.emptyCart();
    for  (let i = 0; i < this.cart.stores.length ; i++){
      this.cart.stores[i].subTotal = 0;
    }
    console.log("el carrito es ", this.cart);
  }
}
