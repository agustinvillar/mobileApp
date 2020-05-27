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
    this.clearCart();
  }

  // clear cart item
  clearCart() {
    this.cart = {
      stores: [],
      total: 0,
      userId: null
    };
  }


  getCartUserId() {
    return this.userId;
  }
  //calculate amount of items in carts
  calculateItemsCount() {
    let itemCount = 0;
    // group item by store
    for (let i in this.cart.stores) {
      itemCount += this.cart.stores[i].items.length;
    }
    return itemCount;
  }

  // add item to cart
  addItem(item: Item, quantity: number, store: Store, options: Array<ItemVariableDetail>, guestComment: string) {
    let itemFound = false;
    let cartItem;

    if(!item.priceWithDiscount){
      item.priceWithDiscount = item.price;
    }
    options = (options && options.length) ? options : null;

    // group item by store
    for (let i in this.cart.stores) {
      for (let j in this.cart.stores[i].items) {
        cartItem = this.cart.stores[i].items[j];

        // if item has found, just minus the qty
        if ((cartItem.id == item.id)) {
          if (this.isSame(cartItem.options, options)) {
            cartItem.quantity += quantity;
            itemFound = true;
            break;
          }
        }
      }
    }
    // if item can not be found, add item object to cart
    if (!itemFound) {
      let subtotal = item.price;
      if (options && options.length) {
        options.forEach(opt => {
          subtotal += Number(opt.price);
        });
      }

      let st = {
        id: store.id,
        name: store.name,
        items: [
          {
            id: item.id,
            name: item.name,
            priceWithDiscount: item.priceWithDiscount,
            guestComment: guestComment,
            price: item.price,
            quantity: quantity,
            thumbnail: item.thumbnail,
            options: options,
            subTotal: subtotal
          }
        ],
        subTotal: subtotal
      };
      this.cart.stores.push(st);
    }

    this.calculateCart();
    this.save();
  }

  // increase the quantity for item
  addQty(itemId: string, quantity: number, options: Array<ItemVariable>) {
    let cartItem;
    options = (options && options.length) ? options : null;

    for (let i in this.cart.stores) {
      for (let j in this.cart.stores[i].items) {
        cartItem = this.cart.stores[i].items[j];

        if (cartItem.id == itemId) {
          if (this.isSame(cartItem.options, options)) {
            cartItem.quantity += quantity;
            break;
          }
        }
      }
    }
    this.calculateCart();
    this.save();
  }

  // remove item from cart
  removeItem(item: CartItem, quantity: number) {
    let cartItem;

    for (let i in this.cart.stores) {
      for (let j in this.cart.stores[i].items) {
        cartItem = this.cart.stores[i].items[j];

        if (cartItem.id == item.id) {
          if (this.isSame(cartItem, item)) {
            let qty = cartItem.quantity - quantity;
            if (qty > 0) {
              cartItem.quantity -= quantity;
            } else {
              this.cart.stores[i].items.splice(parseInt(j), 1);
            }
            break;
          }
        }
      }
    }

    this.calculateCart();
    this.save();
  }

  // calculate cart total
  calculateCart() {
    let total = 0;
    let storeTotal;

    this.cart.stores.map(store => {
      storeTotal = 0;
      store.items.map(item => {
        if(item.priceWithDiscount){
          item.subTotal = item.priceWithDiscount * item.quantity;
        }
        else{
          item.subTotal = item.subTotal * item.quantity;
        }
        total += item.subTotal;
        storeTotal += item.subTotal
      });
      store.subTotal = storeTotal;
    });

    this.cart.total = total;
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
      if (cart && cart.stores) {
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
    for (let i in this.cart.stores) {
      this.cart.stores[i].items = [];
    }
    this.calculateCart();
    this.save();
  }
}
