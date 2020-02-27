import { Component } from '@angular/core';
import { NavController, NavParams, MenuController, Platform } from 'ionic-angular';
import { CheckoutPage } from "../checkout/checkout";
import { CheckoutTAPage } from "../checkoutTA/checkoutTA";
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { TableOpening } from "../../models/tableOpening";
import { TableProvider } from "../../providers/table/table";
import { ItemProvider } from "../../providers/item/item";
import Swal from 'sweetalert2'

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
  isBooking: boolean;
  bookingRef: string;
  guestComment: string;

  constructor(public nav: NavController, public cartProvider: CartProvider, public tableProvider: TableProvider,
    public navParams: NavParams, public menuCtrl: MenuController, public platform: Platform, public itemProvider: ItemProvider) {
    this.cart = this.cartProvider.get();
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.store = this.navParams.get('store');
    this.bookingRef = this.navParams.get('bookingRef');
    this.isBooking = this.navParams.get('isBooking');
    if (!this.isTakeAway){
      this.currentTableOpening = tableProvider.getCurrentTableOpening();
    }
    menuCtrl.enable(false);   
    this.checkActiveItems(); 
  }

  // plus quantity
  addQty(item) {
    this.cartProvider.addQty(item.id, 1, item.variations, item.size);
  }
  ionViewWillEnter(){
    this.platform.registerBackButtonAction(() =>{
      this.nav.pop();
    })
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
    let data = {cart: this.cart, store: this.store, guestComment: this.guestComment};
    if (!this.isTakeAway){
      data["tableOpening"]= this.currentTableOpening;
      data["orderTotal"]= this.cart.total;
      this.nav.push(CheckoutPage, data);
      }
    if (this.isBooking) {
      data["isBooking"]= this.isBooking;
      data["bookingRef"]= this.bookingRef;
      this.nav.push(CheckoutTAPage, data);
    }
    if (this.isTakeAway && !this.isBooking) {
      this.nav.push(CheckoutTAPage, data);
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

  checkActiveItems() {
    this.cart.stores.forEach(cartStore => {
      cartStore.items.forEach(cartItem => {
        this.itemProvider.get(cartItem.id).subscribe(
          item => {
            if (!item.isActive)
              this.forcedRemoveItem(cartItem);
          }
        );
      });
    });
  }

  forcedRemoveItem(cartItem) {
    this.remove(cartItem, cartItem.quantity);
    this.alertCartChanges();
  }

  alertCartChanges() {
    Swal({
      type: 'warning',
      title: '¡Aviso!',
      html: 'Un producto de tu carrito ya no está disponible' +
      '<br><br><div class="swalButtonContainer">'+
      '<button id="btnOk" type="button" role="button" class="customSwalBtnRed roundedButton">'+ 
      'Ok'+'</button>'+
      '<button id="btnCart" type="button" role="button" class="customSwalBtnGreen roundedButton">'+
      'Ver pedido'+'</button><br></div>',
      showConfirmButton: false
    });
    let btn = document.getElementById("btnOk");
    btn.addEventListener("click", (e:Event) => {
      Swal.close();
    });
    let btn2 = document.getElementById("btnCart");
    btn2.addEventListener("click", (e:Event) => {
      if (this.nav.getActive().name !== 'CartPage')
        this.nav.push(CartPage);
      Swal.close();
    });
  }
}
