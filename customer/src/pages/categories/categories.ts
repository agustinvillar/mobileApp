import { Component } from '@angular/core';
import { DocumentReference } from '@firebase/firestore-types';
import { MenuController, NavController, NavParams, Platform } from 'ionic-angular';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import { Cart } from '../../models/cart';
import { Item } from "../../models/item";
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { ApiStoreProvider } from "../../providers/API/apiStoreProvider";
import { BookingProvider } from '../../providers/booking/booking';
import { CartProvider } from '../../providers/cart/cart';
import { CategoryProvider } from '../../providers/category/category';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { CATEGORY_ROUTE, DEFAULT_IMG_PLACEHOLDER, DEFAULT_ITEM_THUMB } from '../../providers/constants';
import * as Enums from '../../providers/enums';
import { ERROR_BOOKING_WAS_CANCELED } from '../../providers/errors';
import { ItemProvider } from '../../providers/item/item';
import { LoadingProvider } from '../../providers/loading/loading';
import { StoreProvider } from "../../providers/store/store";
import { SwalProvider } from '../../providers/swal/swal';
import { TableProvider } from "../../providers/table/table";
import { CartPage } from "../cart/cart";
import { HomePage } from '../home/home';
import { ItemPage } from '../item/item';


@Component({
  selector: 'page-categories',
  templateUrl: 'categories.html'
})
export class CategoriesPage {
  readonly RECOMMENDED_QUANTITY: number = 5;
  readonly DEFAULT_IMG_PLACEHOLDER: string = DEFAULT_IMG_PLACEHOLDER;
  readonly DEFAULT_ITEM_THUMB: string = DEFAULT_ITEM_THUMB;

  store: any;
  isTakeAway: boolean = false;
  isBooking: boolean;
  bookingRef: DocumentReference;
  tableOpeningFamily: TableOpeningFamily;
  storeIdForDemo: any;
  cart: Cart;
  public alertPresented: any;
  subscription: Subscription;
  itemsSubs: Array<Subscription> = [];
  categoryRoute = CATEGORY_ROUTE;
  menu: Array<{ name: string, fileName: string, items: Array<Item> }> = [];
  categoryItemsSubscription: Array<Subscription> = new Array<Subscription>();
  bookingSubscription: Subscription;
  enteredOnceAlready: boolean = true;
  storeId: string;
  recommendedItems: Array<Item> = [];

  constructor(
    public nav: NavController, public navParams: NavParams, public itemProvider: ItemProvider,
    public tableProvider: TableProvider, public apiStoreProvider: ApiStoreProvider, public menuCtrl: MenuController,
    public platform: Platform, public cartProvider: CartProvider, public storeProvider: StoreProvider,
    public loadingProvider: LoadingProvider, private swalProvider: SwalProvider,
    public commonCodeProvider: CommonCodeProvider, public categoryProvider: CategoryProvider,
    public bookingProvider: BookingProvider,
  ) {
    this.alertPresented = false;
    this.cart = this.cartProvider.get();
    this.storeId = this.navParams.get('store').id;
    if (this.cart.store && this.cart.store.id != this.storeId) {
      this.cartProvider.clearCart();
      this.cart = this.cartProvider.get();
    }
    this.enteredOnceAlready = true;

    this.isTakeAway = this.navParams.get('isTakeAway');
    this.isBooking = this.navParams.get('isBooking') ? this.navParams.get('isBooking') : false;
    this.tableOpeningFamily = this.navParams.get('tableOpeningFamily');
    this.bookingRef = this.navParams.get('bookingRef');
    this.storeIdForDemo = 1;
    menuCtrl.enable(false);

    if (this.bookingRef) {
      this.bookingSubscription = this.bookingProvider.bookingsSubject.subscribe(res => {
        let books: any = res;
        let found = books.find(b => {
          return this.bookingRef == b.id;
        })
        if (found && found.bookingState == Enums.bookingStatus.Cancelada) {
          this.swalProvider.showInfo(ERROR_BOOKING_WAS_CANCELED, 'error');
          this.nav.popToRoot();
        }
      })
    }
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showIsEditingError();
      this.cartProvider.emptyCart();
      this.nav.popToRoot();
    }
  }

  initItemsSubs() {
    let catego;
    this.categoryItemsSubscription.push(
      this.itemProvider.subToStoreItems(this.store.id).subscribe(res => {
        if (res.length === 0) { return; }

        let aux: any = res;
        this.menu = [];
        this.store.categoryStore.sort(function (a, b) {
          let nameA = a.name.toUpperCase(); // ignore upper and lowercase
          let nameB = b.name.toUpperCase(); // ignore upper and lowercase
          if (nameA < nameB) {
            return -1;
          }
          if (nameA > nameB) {
            return 1;
          }
          return 0;
        });
        for (let category of this.store.categoryStore) {
          if (category.customCategory) {
            let items = aux.filter(item => {
              return item.categoryId == category.categoryId || item.categoryId == category.id && item.isActive;
            })
            if (items.length > 0) {
              this.menu.push({
                name: category.name,
                fileName: category.thumbnail,
                items: items
              });
            }
          } else {
            let items = aux.filter(item => {
              return item.categoryId == category.categoryId || item.categoryId == category.id && item.isActive;
            })
            catego = this.categoryProvider.getCategories().find(cat => {
              return cat.id == category.categoryId || cat.id == category.id;
            });
            if (items.length > 0) {
              this.menu.push({
                name: category.name,
                fileName: catego && catego.fileName ? this.categoryRoute + catego.fileName : '',
                items: items
              });
            }
          }
        }
        this.cartProvider.refreshCart();
        this.recommendedItems = this.itemProvider.getRecommended(this.RECOMMENDED_QUANTITY);
        this.hideLoader();
      })
    )
  }


  hideLoader() {
    this.loadingProvider.dismiss();
  }

  viewItem(item) {
    this.loadingProvider.present();
    this.nav.push(ItemPage, {
      item: item,
      store: this.store,
      isTakeAway: this.isTakeAway,
      isBooking: this.isBooking,
      bookingRef: this.bookingRef,
      tableOpeningFamily: this.tableOpeningFamily
    })
  }

  ionViewWillEnter() {
    this.subscription = this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == this.storeId;
      })
      if (restoExist) {
        this.store = restoExist;
        this.checkIfItsEditing(restoExist);
        this.initItemsSubs();
      } else {
        this.nav.push(HomePage);
      }
    });
    if (!this.enteredOnceAlready) this.initItemsSubs();
    this.platform.registerBackButtonAction(() => {
      let view = this.nav.getActive();
      if (view.component.name == "CategoriesPage") {
        this.cart.total > 0 ? this.confirmLeaving() : this.nav.pop();
      }
    });
  }

  ionViewDidEnter() {
    this.platform.registerBackButtonAction(() => {
      let view = this.nav.getActive();
      if (view.component.name == "CategoriesPage") {
        if (this.cart.total > 0) {
          this.confirmLeaving();
        }
        else {
          if (this.nav.canGoBack()) {
            this.nav.pop();
          }
        }
      }
    });
  }
  ionViewDidLeave() {
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      }
    });
  }

  confirmLeaving() {
    this.swalProvider.showClearCart();

    let btn = document.getElementById("btnTakeAwayConfirm");
    btn.addEventListener("click", () => {
      this.commonCodeProvider.setTimeOut(function () { Swal.close(); }, 300);
      this.cartProvider.emptyCart();
      this.nav.pop();
    });
    let btn2 = document.getElementById("btnTakeAwayDismiss");
    btn2.addEventListener("click", () => {
      this.commonCodeProvider.setTimeOut(function () { Swal.close(); }, 300);
    });
  }

  goToCart() {
    let data = { isTakeAway: this.isTakeAway, store: this.store };
    if (this.isTakeAway) {
      if (this.isBooking) {
        data["isBooking"] = true;
        data["bookingRef"] = this.bookingRef;
        this.nav.push(CartPage, data);
      } else {
        this.nav.push(CartPage, data);
      }
    } else {
      this.nav.push(CartPage, data);
    }
  }

  mozo() {
    this.tableProvider.askForWaiter();
    this.swalProvider.showInfo("Enviarémos un mozo a su mesa!", 'info');
  }

  getCategoryPhoto(item: Item) {
    if (item.categoryFilters && item.categoryFilters.length > 0) {
      let aux = item.categoryFilters;
      item.thumbnail = aux.pop().photo;
      return item.thumbnail;
    }
    else {
      item.thumbnail = 'assets/img/ionic.png';
      return item.thumbnail;
    }
  }

  ionViewWillLeave() {
    this.enteredOnceAlready = false;
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.itemsSubs) {
      this.itemsSubs.forEach(sub => sub.unsubscribe());
    }
    if (this.bookingSubscription) this.bookingSubscription.unsubscribe();
    if (this.categoryItemsSubscription && this.categoryItemsSubscription.length > 0) {
      for (let sub of this.categoryItemsSubscription) {
        sub.unsubscribe();
      }
      this.categoryItemsSubscription = [];
    }
  }

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }
}
