import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { CheckoutPage } from "../checkout/checkout";
import { Storage } from '@ionic/storage';
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { TableOpening } from "../../models/tableOpening";
import { TableProvider } from "../../providers/table/table";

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

  constructor(public nav: NavController, public storage: Storage, public cartProvider: CartProvider, public tableProvider: TableProvider) {
    this.cart = this.cartProvider.get();
    // this.cart = {
    //   stores: [],
    //   total: 0,
    //   userId: cartProvider.getCartUserId()
    // };
    this.currentTableOpening = tableProvider.getCurrentTableOpening();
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
  console.log("el table Opening en el carrito es", this.currentTableOpening);
    this.nav.push(CheckoutPage, {cart: this.cart, tableOpening: this.currentTableOpening});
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
