import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Item } from '../../models/item';
import { Cart } from '../../models/cart';
import { Store } from '../../models/store';
import { CartItem } from "../../models/cart-item";
import { ItemVariable } from '../../models/itemVariable';
import { ItemVariableDetail } from '../../models/itemVariableDetail';
import { DEFAULT_STORE_LOGO } from '../constants';
import { ItemProvider } from '../item/item';
import { SwalProvider } from '../swal/swal';
import { StoreProvider } from '../store/store';

/*
 Generated class for the CartProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class CartProvider {
  private cart: Cart;
  private userId: string;

  constructor(public afs: AngularFirestore, public itemProvider: ItemProvider, public swalProvider:SwalProvider,
    private storeProvider: StoreProvider) {
    this.clearCart();
  }

  // clear cart item
  clearCart() {
    this.cart = {
      items: [],
      total: 0,
      userId: this.userId ? this.userId : null,
      store: null,
    };
  }


  getCartUserId() {
    return this.userId;
  }
  //calculate amount of items in carts
  calculateItemsCount() {
    let itemCount = 0;
    // group item by store
    itemCount = this.cart.items.length;
    return itemCount;
  }

  // add item to cart
  addItem(item: Item, quantity: number, store: Store, options: Array<ItemVariableDetail>, guestComment: string, itemIsTA: boolean) {
    let itemFound = false;
    let cartItem;

    if(!item.priceWithDiscount){
      item.priceWithDiscount = item.price;
    }
    if(!item.priceWithDiscountTA){
      item.priceWithDiscountTA = item.priceTA;
    }
    options = (options && options.length) ? options : null;
    if (this.cart.items && this.cart.items.length > 0 && this.cart.store && this.cart.store.id != store.id) {
      throw 'ErrorCart';
    }
    if (!this.cart.store || this.cart.store.id != store.id) {
      this.cart.store = {
        id: store.id,
        name: store.name,
        logoImage: store.logoImage
      };
    }
    for (let cartItem of this.cart.items) {
      // if item has found, just minus the qty
      if ((cartItem.id == item.id)) {
        if (this.isSame(cartItem.options, options)) {
          cartItem.quantity += quantity;
          itemFound = true;
          break;
        }
      }
    }
    // if item can not be found, add item object to cart
    if (!itemFound) {
      let subtotal;
      if(itemIsTA && item.priceTA && item.priceTA>0){
        subtotal = item.priceTA;
        if(item.promotions && item.promotions.activated){
        subtotal = item.priceWithDiscountTA;
        }
        else{
          this.storeProvider.getStoreById(item.storeId).then((st: Store)=>{
            st.categoryStore.forEach(cat=>{
              if(cat.id == item.categoryId){
                if(cat.promotions && cat.promotions.activated){
                  if(item.priceWithDiscountTA){
                    subtotal = item.priceWithDiscountTA
                  }
                }
              }
            })
          });
        }
      }
      else{
        subtotal = item.price;
        if(item.promotions && item.promotions.activated){
          subtotal = item.priceWithDiscount;
        }
        else{
          this.storeProvider.getStoreById(item.storeId).then((st: Store)=>{
            st.categoryStore.forEach(cat=>{
              if(cat.id == item.categoryId){
                if(cat.promotions && cat.promotions.activated){
                  if(item.priceWithDiscountTA){
                    subtotal = item.priceWithDiscountTA
                  }
                }
              }
            })
          });
        }
      }
      if (options && options.length) {
        options.forEach(opt => {
          subtotal +=( Number(opt.price) *  Number(opt.qty));
        });
      }
      if (!store.logoImage) {
        store.logoImage = DEFAULT_STORE_LOGO;
      }
      if (!this.cart.store || this.cart.store.id != store.id) {
        this.cart.store = {
          id: store.id,
          name: store.name,
          logoImage: store.logoImage
        };
      }
      let price;
      if(itemIsTA && item.priceTA && item.priceTA>0){
        price = item.priceTA;
        if(item.promotions && item.promotions.activated){
          price = item.priceWithDiscountTA;
        }
        else{
          this.storeProvider.getStoreById(item.storeId).then((st: Store)=>{
            st.categoryStore.forEach(cat=>{
              if(cat.id == item.categoryId){
                if(cat.promotions && cat.promotions.activated){
                  if(item.priceWithDiscountTA){
                    price = item.priceWithDiscountTA
                  }
                }
              }
            })
          })
        }
      }
      else{
        price = item.price;
        if(item.promotions && item.promotions.activated){
          price = item.priceWithDiscount
        }
        else{
          this.storeProvider.getStoreById(item.storeId).then((st: Store)=>{
            st.categoryStore.forEach(cat=>{
              if(cat.id == item.categoryId){
                if(cat.promotions && cat.promotions.activated){
                  if(item.priceWithDiscountTA){
                    price = item.priceWithDiscountTA
                  }
                }
              }
            });
          });
        }
      }
      this.cart.items.push(
        {
          id: item.id,
          name: item.name,
          guestComment: guestComment,
          priceWithDiscount: item.priceWithDiscount,
          priceWithDiscountTA: item.priceWithDiscountTA,
          price: price,
          quantity: quantity,
          thumbnail: item.thumbnail,
          options: options,
          subTotal: subtotal,
          storeId: item.storeId,
          categoryId: item.categoryId,
          promotions: item.promotions,
          total: subtotal,
        });
    }
    this.calculateCart();
  }

  // increase the quantity for item
  addQty(itemId: string, quantity: number, options: Array<ItemVariable>) {
    options = (options && options.length) ? options : null;

    for (let cartItem of this.cart.items) {
      if (cartItem.id == itemId) {
        if (this.isSame(cartItem.options, options)) {
          cartItem.quantity += quantity;
          break;
        }
      }
    }
    this.calculateCart();
  }

  // remove item from cart
  removeItem(item: CartItem) {
    this.cart.items = this.cart.items.filter(i => {
      return !this.isSame(item, i);
    });
    this.calculateCart();
  }

  minusQty(item: CartItem, quantity: number) {
    for (let cartItem of this.cart.items) {
      // if item has found, just minus the qty
      if (cartItem.id == item.id) {
        if (this.isSame(cartItem, item)) {
          let qty = cartItem.quantity - quantity;
          if (qty > 0) {
            cartItem.quantity -= quantity;
          } else {
            this.removeItem(item);
          }
          break;
        }
      }
    }
    this.calculateCart();
  }

  refreshCart() {
    let allIts = this.itemProvider.getAllMemory();
    let foundIt;
    let auxArray = [];
    for(let cartIt of this.cart.items){
      foundIt = allIts.find(it=>{
        return it.id === cartIt.id && it.isActive;
      });
      if(foundIt) auxArray.push(cartIt);
    }
    if(this.cart.items.length != auxArray.length){
      this.swalProvider.showInfo('Un artículo de su carrito ya no se encuentra disponible', 'error');
    }
    this.cart.items = auxArray;
    this.calculateCart();
  }

  // calculate cart total
  calculateCart() {
    let total = 0;
    this.cart.items.map(item => {
      item.subTotal = item.subTotal * item.quantity
     if(item.promotions && item.promotions.activated){
       if(item.priceWithDiscountTA){
         item.subTotal = item.priceWithDiscountTA * item.quantity;
       }
       else{
        item.subTotal = item.priceWithDiscount * item.quantity;
       }
      }
      else{
        this.storeProvider.getStoreById(item.storeId).then((st: Store)=>{
          st.categoryStore.forEach(cat=>{
            if(cat.id == item.categoryId){
              if(cat.promotions && cat.promotions.activated){
                if(item.priceWithDiscountTA){
                  item.subTotal = item.priceWithDiscount * item.quantity;
                }
                else{
                  item.subTotal = item.priceWithDiscount * item.quantity;
                }
              }
            }
          })
        })
      }
      item.total = item.subTotal;
      total += item.total;
    });
    this.cart.total = total;
  }
  // setup init data for cart
  init(userId) {
    this.clearCart();
    this.userId = userId;
    this.cart.userId = userId;
  }

  get() {
    return this.cart;
  }

  isSame(x, y) {
    return x == y || JSON.stringify(x) == JSON.stringify(y);
  }

  emptyCart() {
    this.cart.items = [];
    this.calculateCart();
  }
}
