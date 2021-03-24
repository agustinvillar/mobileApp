import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';

import { DEFAULT_STORE_LOGO } from '../constants';
import { Cart } from '../../models/cart';
import { CartItem } from "../../models/cart-item";
import { ErrorLog } from '../../models/ErrorLog';
import { Extra } from '../../models/extra';
import { Item } from '../../models/item';
import { ItemVariable } from '../../models/itemVariable';
import { ItemVariableDetail } from '../../models/itemVariableDetail';
import { Order } from '../../models/order';
import { Store } from '../../models/store';
import { TableOpening } from '../../models/tableOpening';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';

import * as Enums from '../../providers/enums';
import { AdminNotificationBadgesProvider } from '../adminNotificationBadges/adminNotificationBadges';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { GeneralProvider } from '../API/general/general';
import { ItemProvider } from '../item/item';
import { LoadingProvider } from '../loading/loading';
import { LogProvider } from '../log/log';
import { OrderProvider } from '../order/order';
import { SettingsProvider } from '../settings/settings';
import { SRIntegrationProvider } from '../SRIntegration/SRIntegration';
import { StoreProvider } from '../store/store';
import { SwalProvider } from '../swal/swal';
import { TableProvider } from '../table/table';

@Injectable()
export class CartProvider {
  private cart: Cart;
  private userId: string;

  constructor(
    public afs: AngularFirestore, public itemProvider: ItemProvider, public swalProvider: SwalProvider,
    private storeProvider: StoreProvider, private commonCodeProvider: CommonCodeProvider,
    private orderProvider: OrderProvider, private tableProvider: TableProvider,
    private generalProvider: GeneralProvider, private settingsProvider: SettingsProvider,
    private adminNotificationBadgesProvider: AdminNotificationBadgesProvider,
    private srIntegrationProvider: SRIntegrationProvider, 
    private loadingProvider: LoadingProvider, private logProvider: LogProvider
  ) {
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

  //calculate amount of items in carts
  calculateItemsCount() {
    let itemCount = 0;
    // group item by store
    itemCount = this.cart.items.length;
    return itemCount;
  }

  // add item to cart
  addItem(item: Item, quantity: number, store: Store, options: Array<ItemVariableDetail>, guestComment: string, itemIsTA: boolean, fromMarket: any) {
    let itemFound = false;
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
    if (!store.logoImage) {
      store.logoImage = DEFAULT_STORE_LOGO;
    }
    if (!this.cart.store || this.cart.store.id != store.id) {
      this.setCartStore(store);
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
      if(itemIsTA && !fromMarket && item.priceTA && item.priceTA>0){
        subtotal = Number(item.priceTA);
        if(item.priceTA == item.priceWithDiscountTA)
          subtotal = Number(item.priceTA);
        else if(item.priceTA > item.priceWithDiscountTA)
          subtotal = Number(item.priceWithDiscountTA);
      }
      else if(fromMarket){
        subtotal = Number(item.priceTA);
        if(item.priceTA == item.priceWithDiscountMarket)
          subtotal = Number(item.priceTA);
        else if(item.priceTA > item.priceWithDiscountMarket)
          subtotal = Number(item.priceWithDiscountMarket);
      }
      else{
        subtotal = Number(item.price);
        if(item.price == item.priceWithDiscount)
          subtotal = Number(item.price);
        else if(item.price > item.priceWithDiscount)
          subtotal = Number(item.priceWithDiscount);
      }
      if (options && options.length) {
        for (let i = 0; i < options.length; i++) {
          const opt = options[i];
          if(opt.qty > 0 && Number(opt.price) > 0)
            subtotal += (Number(opt.price) * opt.qty);
        }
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
        price = Number(item.priceTA);
      }
      else{
        price = Number(item.price);
      }
      this.cart.items.push(
        {
          id: item.id,
          name: item.name,
          softId: item.softId || '',
          guestComment: guestComment,
          priceWithDiscount: item.priceWithDiscount ? Number((+item.priceWithDiscount).toFixed(2)) : null,
          priceWithDiscountTA: item.priceWithDiscountTA ? Number((+item.priceWithDiscountTA).toFixed(2)) : null,
          price: Number((+price).toFixed(2)),
          priceTA: item.priceTA ? Number((+item.priceTA).toFixed(2)) : null,
          itemIsTA: itemIsTA,
          quantity: quantity,
          thumbnail: item.thumbnail,
          options: options,
          subTotal: Number((+subtotal).toFixed(2)),
          storeId: item.storeId,
          categoryId: item.categoryId,
          promotions: item.promotions,
          total: Number((+subtotal).toFixed(2)),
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
      if(foundIt){
        auxArray.push(cartIt);
      }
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
      item.total = item.subTotal * item.quantity;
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
  
  setCartStore(store: Store) {
    this.cart.store = {
      id: store.id,
      name: store.name,
      logoImage: store.logoImage
    };
  }

  async confirmTableExtras(currentTableOpening: TableOpening, currentTableFamily: TableOpeningFamily, extras: Extra[]) {
    if (!this.cart.store) {
      const store = await this.storeProvider.getStoreById(currentTableOpening.storeId);
      this.storeProvider.setCurrentStore(store);
      this.setCartStore(store);
    }

    extras.forEach(extra => { 
      this.cart.items.push({
        isExtra: true,
        name: extra.name,
        price: extra.price,
        priceWithDiscount: extra.price,
        priceWithDiscountTA: extra.price,
        subTotal: extra.price,
        total: extra.price,
        quantity: 1,
        storeId: this.cart.store.id,
        options: [],
        softId: extra.softId || ''    
      });
    });
    this.calculateCart();
    
    if (this.cart.items.length) await this.confirmTableOrder(currentTableOpening, currentTableFamily);
  }

  async confirmTableOrder(currentTableOpening: TableOpening, currentTableFamily: TableOpeningFamily) {
    try {
      this.loadingProvider.present('Creando el pedido...');
      let totalToPay = 0;
      const address: any = "" + this.commonCodeProvider.getTableNumberToShow(currentTableOpening);
      totalToPay += Number(this.cart.total);
      let items = [];
      let itemMessage = "";      

      for (let item of this.cart.items) { items.push(item); }
      if (items) {
        itemMessage = items.length > 1 ?
          items[0].name + " y " + (items.length - 1) + " items más" :
          itemMessage = items[0].name + "";
      }

      if (!currentTableOpening.closed) {
        const [ increDate, orderNum ] = await Promise.all([
          this.generalProvider.getServerIncrementalAndDate(),
          this.settingsProvider.getOrderNumberAndIncrease()
        ]);

        try {                
          const orders: Order[] = await this.orderProvider.add({
            items: this.cart.items, 
            address: address, 
            tableOpeningFamilyId: currentTableFamily.id, 
            tableOpeningId: currentTableOpening.id,  
            userName: currentTableOpening.userName, 
            guestComment: '', 
            incremental: increDate.Number, 
            time: increDate.Date, 
            store: this.cart.store,
            logoImage: this.cart.store.logoImage, 
            orderNum: orderNum.toString()
          });
          
          this.emptyCart();          

          await this.orderProvider.addOrderFamily({
            items: items, 
            store: this.cart.store,
            address: address, 
            openingId: currentTableFamily.id, 
            orderType: Enums.orderType.Mesa, 
            userName: currentTableOpening.userName
          });

          const store: Store = await this.storeProvider.getStoreById(currentTableOpening.storeId);
          this.storeProvider.updateTableNotification(store, address);
          this.adminNotificationBadgesProvider.addNotificationTableActivity(currentTableFamily.storeId);
          const familyOrders = await this.orderProvider.getAllFamilyOrdersQuery(currentTableFamily.id);
          await this.tableProvider.setTableOpeningAddTotalToPay(currentTableOpening, totalToPay, itemMessage, currentTableFamily.culteryPricePerHead, familyOrders);
          if (this.srIntegrationProvider.isSRStore(store)) {
            this.srIntegrationProvider.sendOrdersToSoftRestaurant({
              store: store, 
              orders: orders, 
              tableNumber: currentTableOpening.tableNumber, 
              tableOpening: currentTableOpening,
              paymentId : 0
            });
          }

          this.loadingProvider.dismiss();
          await this.swalProvider.showInfo(
            "<p>¡Tu pedido ha sido creado!</p>" +
            "<p>Podrás ver los cambios de estado de tu pedido en 'Ver mi pedido'. Te enviaremos notificaciones cuando se actualice el estado.</p>" +
            "<p>¡Recuerda que siempre puedes pedir asistencia a un mozo!</p>",
            "success"
          );
        } catch (e) {
          const error: ErrorLog = {
            error: JSON.stringify(e),
            extraData: e,
            userId: this.cart.userId,
            page: "CartProvider",
            function: "confirmTableOrder CTO124",
            module: "mobileApp"
          }
          this.logProvider.addError(error);
          this.logProvider.logErrors(error);
          this.logProvider.sendErrorViaEmail(error);
          this.loadingProvider.dismiss();
          throw(e);
        }
      }
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        extraData: e,
        userId: this.cart.userId,
        page: "CartProvider",
        function: "confirmTableOrder CTO123",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
      this.loadingProvider.dismiss();
      throw(e);
    }
  }

  async proceedToStore(storeId: string, isTA: boolean): Promise<boolean> {
    if (isTA && this.calculateItemsCount() > 0 && this.get().store.id != storeId) {
      const swal = await this.swalProvider.showClearCartEnter();
      if (!swal.value) return false;      
      this.emptyCart();     
    }
    return true
  }
}
