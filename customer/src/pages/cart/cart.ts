import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { CheckoutPage } from "../checkout/checkout";
import { CheckoutTAPage } from "../checkoutTA/checkoutTA";
import { Storage } from '@ionic/storage';
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { TableOpening } from "../../models/tableOpening";
import { TableProvider } from "../../providers/table/table";
import { StoreProvider } from "../../providers/store/store";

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

  constructor(public nav: NavController, public storage: Storage, public cartProvider: CartProvider, public tableProvider: TableProvider,
    public navParams: NavParams, public storeProvider: StoreProvider) {
    this.cart = this.cartProvider.get();
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.store = this.navParams.get('store');
    console.log("el store es", this.store);
    console.log("el carrito es ", this.cart);

    if (this.store == undefined)
    {
      if (this.cart != undefined)
      {
        let storeId = this.cart.stores[(this.cart.stores.length)-1].id;
        this.store = storeProvider.getStore(this.cart.stores[(this.cart.stores.length)-1].id);
      }
    }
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
    this.store = this.storeProvider.getStoreInUse();
    if (!this.isTakeAway){
      if (this.currentTableOpening != undefined)
      {
        this.nav.push(CheckoutPage, {cart: this.cart, tableOpening: this.currentTableOpening, store: this.store, orderTotal: this.cart.total });
      }
      else{
        this.nav.push(CheckoutTAPage, {cart: this.cart, store: this.store});
      }
    }else{
      this.nav.push(CheckoutTAPage, {cart: this.cart, store: this.store});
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
  }
}
