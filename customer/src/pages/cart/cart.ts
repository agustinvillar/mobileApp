import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { CheckoutPage } from "../checkout/checkout";
import { CheckoutTAPage } from "../checkoutTA/checkoutTA";
import { Storage } from '@ionic/storage';
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { TableOpening } from "../../models/tableOpening";
import { TableProvider } from "../../providers/table/table";
import { DocumentReference } from '@firebase/firestore-types';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import Swal from 'sweetalert2';
import { HomePage } from '../home/home';
declare let swal: any;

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
  user: User;
  currentTableOpening : TableOpening;
  isTakeAway: boolean = false;
  store: any;
  isBooking: boolean;
  bookingRef: string;

  constructor(public nav: NavController, public storage: Storage, public cartProvider: CartProvider, public tableProvider: TableProvider,
    public navParams: NavParams, public userProvider: UserProvider) {
    this.user = userProvider.getCurrentUser();
    this.cart = this.cartProvider.get();
    this.isTakeAway = this.navParams.get('isTakeAway');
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
      if(this.user.debt != 0){
        Swal({
          title: '<strong>Deuda Encontrada</strong>',
          type: 'info',
          html:'Usted cuenta con una deuda pendiente de ' + this.user.debt + '$. De continuar se le cobrará el cargo antes mencionado'+
          '<br><br><div class="swalButtonContainer"><button id="btnCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
          '<button id="btnContinue" type="button" role="button" class="customSwalBtnGreen" >' + 'Continuar con el Pedido' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnCancel");
        btn.addEventListener("click", (e:Event) => {
          Swal.close();
          this.nav.push(HomePage);
        });
        let btn2 = document.getElementById("btnContinue");
        btn2.addEventListener("click", (e:Event) =>{
      this.nav.push(CheckoutPage, {cart: this.cart, tableOpening: this.currentTableOpening, store: this.store, orderTotal: this.cart.total });
      Swal.close();
        });
      }
      else{
        this.nav.push(CheckoutPage, {cart: this.cart, tableOpening: this.currentTableOpening, store: this.store, orderTotal: this.cart.total });
      }
    }
    if (this.isBooking) {
      if(this.user.debt != 0){
        Swal({
          title: '<strong>Deuda Encontrada</strong>',
          type: 'info',
          html:'Usted cuenta con una deuda pendiente de ' + this.user.debt + '$. De continuar se le cobrará el cargo antes mencionado'+
          '<br><br><div class="swalButtonContainer"><button id="btnCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
          '<button id="btnContinue" type="button" role="button" class="customSwalBtnGreen" >' + 'Continuar con el Pedido' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnCancel");
        btn.addEventListener("click", (e:Event) => {
          Swal.close();
          this.nav.push(HomePage);
        });
        let btn2 = document.getElementById("btnContinue");
        btn2.addEventListener("click", (e:Event) =>{
      this.nav.push(CheckoutTAPage, {cart: this.cart, store: this.store, isBooking: this.isBooking, bookingRef: this.bookingRef});
      Swal.close();
    });
  }
  else{
    this.nav.push(CheckoutTAPage, {cart: this.cart, store: this.store, isBooking: this.isBooking, bookingRef: this.bookingRef});
  }
}
    if (this.isTakeAway && !this.isBooking) {
      if(this.user.debt != 0){
        Swal({
          title: '<strong>Deuda Encontrada</strong>',
          type: 'info',
          html:'Usted cuenta con una deuda pendiente de ' + this.user.debt + '$. De continuar se le cobrará el cargo antes mencionado'+
          '<br><br><div class="swalButtonContainer"><button id="btnCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
          '<button id="btnContinue" type="button" role="button" class="customSwalBtnGreen" >' + 'Continuar con el Pedido' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById("btnCancel");
        btn.addEventListener("click", (e:Event) => {
          Swal.close();
          this.nav.push(HomePage);
        });
        let btn2 = document.getElementById("btnContinue");
        btn2.addEventListener("click", (e:Event) =>{
          Swal.close();
      this.nav.push(CheckoutTAPage, {cart: this.cart, store: this.store});

    });
  }
  else{
    this.nav.push(CheckoutTAPage, {cart: this.cart, store: this.store});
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
