import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Item } from '../../models/item';
import { Cart } from '../../models/cart';
import { Store } from '../../models/store';
import { CartItem } from "../../models/cart-item";
import { ItemVariable } from '../../models/itemVariable';
import { ItemVariableDetail } from '../../models/itemVariableDetail';

/*
 Generated class for the CartProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class CartProvider {
  private cart: Cart;
  private userId: string;

  constructor(public afs: AngularFirestore) {
    this.cart = {
      userId: undefined,
      items: [],
      total: 0,
    };
  }

  // clear cart item
  clearCart() {
    this.cart = {
      userId: this.userId,
      items: [],
      total: 0,
    };
  }

  getCartUserId() {
    return this.userId;
  }

  // add item to cart
  addItem(item: Item, quantity: number, options: Array<ItemVariableDetail>) {
    let itemFound = false;
    options = (options && options.length) ? options : null;
    // group item by store
    for (let cartItem of this.cart.items) {
      // if item has found, just minus the qty
      if ((cartItem.id == item.id)) {
        if (this.isSame(cartItem.options, options)) {
          cartItem.quantity += quantity;
          cartItem.subTotal = cartItem.price * quantity;
          this.cart.total += cartItem.subTotal;
          itemFound = true;
          break;
        }
      }
    }
    // if item can not be found, add item object to cart
    if (!itemFound) {
      let price = item.price;
      if (options && options.length) {
        options.forEach(opt => {
          price += Number(opt.price);
        });
      }
      let newItem = {
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: quantity,
        thumbnail: item.thumbnail,
        options: options,
        subTotal: price  * quantity,
      }
      this.cart.total += price * quantity;
      this.cart.items.push(newItem);
    }
    
    this.save();
  }

  // increase the quantity for item
  addQty(item: CartItem, quantity: number, options: Array<ItemVariable>) {

    options = (options && options.length) ? options : null;
    this.cart.items.filter(i => {
      if (i.id == item.id) {
        i.quantity = i.quantity + quantity;
      }
    });
    this.cart.total += item.subTotal * quantity;
    this.save();
  }

  // remove item from cart
  removeItem(item: CartItem, quantity: number) {
    let totalAmount = this.cart.total - (item.subTotal * quantity);
    this.cart.items = this.cart.items.filter(i => {
      if (i.id == item.id) {
        i.quantity = i.quantity - quantity;
        return i.quantity > 0;
      } else {
        return true
      }
    });
    this.cart.total = totalAmount;
    this.save();
  }

  save() {
    this.afs.doc('carts/' + this.userId).set(this.cart);
  }

  // setup init data for cart
  init(userId) {
    this.userId = userId;
    this.cart.userId = userId;

    //con esto saco el store
    this.afs.doc<Cart>('carts/' + userId).valueChanges().take(1).subscribe(cart => {
      if (cart && cart.items) {
        this.cart = cart;
      } else {
        this.clearCart();
      }
    });
  }

  get() {
    return this.cart;
  }

  isSame(x, y) {
    return x == y || JSON.stringify(x) == JSON.stringify(y);
  }

  emptyCart() {
    this.clearCart();
    this.save();
  }
}
