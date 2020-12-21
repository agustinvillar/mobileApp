import { Component } from '@angular/core';
import { NavController, NavParams, MenuController, Platform, Events } from 'ionic-angular';
import { TableProvider } from "../../providers/table/table";
import { Item } from "../../models/item";
import { CartPage } from "../cart/cart";
import Swal from 'sweetalert2'
import { DocumentReference } from '@firebase/firestore-types';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Cart } from '../../models/cart';
import { CartProvider } from '../../providers/cart/cart';
import { StoreProvider } from "../../providers/store/store";
import { Subscription } from 'rxjs';
import { ItemProvider } from '../../providers/item/item';
import { ItemPage } from '../item/item';
import { SwalProvider } from '../../providers/swal/swal';
import { HomePage } from '../home/home';
import { LoadingProvider } from '../../providers/loading/loading';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { DEFAULT_IMG_PLACEHOLDER, CATEGORY_ROUTE, DEFAULT_ITEM_THUMB, ITEM_DESCRIPTION_LENGTH } from '../../providers/constants';
import { CategoryProvider } from '../../providers/category/category';
import { BookingProvider } from '../../providers/booking/booking';
import * as Enums from '../../providers/enums';
import { ERROR_BOOKING_WAS_CANCELED } from '../../providers/errors';
import { CategoryPromotions } from '../../models/categoryPromotions';
import { RestoMenu } from '../../models/restoMenu';
import { PreLoadedMenu } from '../../models/preLoadedMenu';
import { RestoMenuByType } from '../../models/restoMenuByType';


@Component({
  selector: 'page-categories',
  templateUrl: 'categories.html'
})
export class CategoriesPage {
  readonly DEFAULT_IMG_PLACEHOLDER: string = DEFAULT_IMG_PLACEHOLDER;
  readonly DEFAULT_ITEM_THUMB: string = DEFAULT_ITEM_THUMB;
  readonly DESCRIPTION_LIMIT: number = ITEM_DESCRIPTION_LENGTH;
  readonly recommendedOptions = {
    mainTitle: 'Sugerencias del restaurante:',
    showPrice: true
  };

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
  menu: Array<{ name: string, isActive: boolean, fileName: string, items: Array<Item>, promotion: Array<CategoryPromotions>, collapsed: boolean, id:string }> = [];
  categoryItemsSubscription: Array<Subscription> = new Array<Subscription>();
  bookingSubscription: Subscription;
  enteredOnceAlready: boolean = true;
  storeId: string;
  immediateTA?: boolean;
  restoMenu: RestoMenu;
  allMenus: Array<PreLoadedMenu>;
  prevMenu: any;

  constructor(
    public nav: NavController, public navParams: NavParams, public itemProvider: ItemProvider,
    public tableProvider: TableProvider, public menuCtrl: MenuController,
    public platform: Platform, public cartProvider: CartProvider, public storeProvider: StoreProvider,
    public loadingProvider: LoadingProvider, private swalProvider: SwalProvider,
    public commonCodeProvider: CommonCodeProvider, public categoryProvider: CategoryProvider,
    public bookingProvider: BookingProvider, public events: Events
  ) {
    this.alertPresented = false;
    this.cart = this.cartProvider.get();
    this.store = this.navParams.get('store');
    this.storeId = this.store.id;
    if (this.cart.store && this.cart.store.id != this.storeId) {
      this.cartProvider.clearCart();
      this.cart = this.cartProvider.get();
    }
    this.enteredOnceAlready = true;

    this.isTakeAway = this.navParams.get('isTakeAway');
    this.immediateTA = this.navParams.get('immediateTA');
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
    this.categoryItemsSubscription.push(
      this.itemProvider.subToStoreItems(this.store.id).subscribe(res => {
        if (res.length === 0) { return; }
        let aux: any = res;
        if (this.restoMenu) {
          try {
            let menu;
            let items;
            let category;
            let allCats = this.categoryProvider.getCategories();
            let findGeneralCat;
            let loadedItems;
            let existsInPreMenu;
            menu = this.evaluateRestoMenu();
            this.categoryProvider.returnAllCats(this.store.id).then(res => {
              let categories: any = res;
              this.menu = [];
              for (let cat of menu.categories) {
                items = [];
                category = categories.find(c => {
                  return c.id == cat.catId;
                });
                items = this.itemProvider.loadAllItems(items, cat.items, aux, this.store);
                if (category) {
                  if (!category.customCategory) {
                    findGeneralCat = allCats.find(c => {
                      return c.id == category.id;
                    });
                    if (findGeneralCat) category = findGeneralCat;
                  }
                  if (items && items.length > 0) {
                    existsInPreMenu = false;
                    loadedItems = true;
                    if (this.prevMenu) {
                      existsInPreMenu = this.prevMenu.find(menuCat => {
                        return menuCat.id == category.id;
                      })
                    }
                    this.menu.push({
                      id:category.id,
                      name: category.name,
                      isActive: category.isActive && category.isActive == false ? false : true,
                      fileName: category.customCategory ? category.thumbnail : category && category.fileName ? this.categoryRoute + category.fileName : '',
                      items: items,
                      promotion: category.promotions ? category.promotions : null,
                      collapsed: existsInPreMenu ? existsInPreMenu.collapsed : false,
                    });
                  }
                }
              }
              if (!loadedItems) this.loadTraditionalMenu(aux);
              this.menu.length == 0 ? this.loadTraditionalMenu(aux) : this.hideLoader();
              this.prevMenu = this.menu;
            })
          } catch (err) {
            this.loadTraditionalMenu(aux);
          }
        } else {
          this.loadTraditionalMenu(aux);
        }
      })
    );
  }

  loadTraditionalMenu(aux) {
    this.menu = [];
    let catego;
    let existsInPreMenu;
    this.store.categoryStore.sort(function(a, b) {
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
          if (this.prevMenu) {
            existsInPreMenu = this.prevMenu.find(menuCat => {
              return menuCat.id == category.id;
            })
          }
          this.menu.push({
            id:category.id,
            name: category.name,
            isActive: category.isActive,
            fileName: category.thumbnail,
            items: items,
            promotion: category.promotions,
            collapsed: existsInPreMenu ? existsInPreMenu.collapsed : false,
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
          if (this.prevMenu) {
            existsInPreMenu = this.prevMenu.find(menuCat => {
              return menuCat.id == category.id;
            })
          }
          this.menu.push({
            id:category.id,
            name: category.name,
            isActive: category.isActive,
            fileName: catego && catego.fileName ? this.categoryRoute + catego.fileName : '',
            items: items,
            promotion: category.promotions,
            collapsed: existsInPreMenu ? existsInPreMenu.collapsed : false,
          });
        }
      }
    }
    this.prevMenu = this.menu;
    this.cartProvider.refreshCart();
    this.hideLoader();
  }

  evaluateRestoMenu() {
    let type: RestoMenuByType;
    if (this.restoMenu.restoMenuType) {
      type = this.restoMenu.restoMenuType;
      if (type.differentMenuByCase) {
        return this.findMenu(type.menuTableOpeningRef);
      } else {
        return this.findMenu(type.menuGlobalRef);
      }
    } else {
      throw 'err';
    }
  }

  findMenu(typeToEvaluate) {
    if (typeToEvaluate) {
      let findMenu = this.allMenus.find(m => {
        return m.id == typeToEvaluate.id;
      });
      if (findMenu) {
        return findMenu;
      } else {
        throw 'err';
      }
    } else {
      throw 'err';
    }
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
    this.events.subscribe('recommendedItemClick', item => this.viewItem(item));
    this.loadingProvider.present();
    this.subscription = this.storeProvider.storesSubject.subscribe(async res => {
      let restoExist = res.find(sto => {
        return sto.id == this.storeId;
      })
      if (restoExist) {
        this.store = restoExist;
        let aux: any = await this.storeProvider.getRestoMenusOnce(this.store.id);
        this.restoMenu = aux;
        aux = await this.storeProvider.getPreLoadedMenusOnce(this.store.id);
        this.allMenus = aux ? aux.menu : null;
        this.checkIfItsEditing(restoExist);
        this.initItemsSubs();
      } else {
        this.loadingProvider.dismiss();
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
  ionViewDidLeave() {
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      }
    });
    if (this.itemsSubs) {
      this.itemsSubs.forEach(sub => sub.unsubscribe());
    }
    if (this.categoryItemsSubscription && this.categoryItemsSubscription.length > 0) {
      for (let sub of this.categoryItemsSubscription) {
        sub.unsubscribe();
      }
      this.categoryItemsSubscription = [];
    }
  }

  confirmLeaving() {
    this.swalProvider.showClearCart();

    let btn = document.getElementById("btnTakeAwayConfirm");
    btn.addEventListener("click", () => {
      this.commonCodeProvider.setTimeOut(function() { Swal.clickCancel(); }, 300);
      this.cartProvider.emptyCart();
      this.nav.pop();
    });
    let btn2 = document.getElementById("btnTakeAwayDismiss");
    btn2.addEventListener("click", () => {
      this.commonCodeProvider.setTimeOut(function() { Swal.clickCancel(); }, 300);
    });
  }

  goToCart() {
    let data = { isTakeAway: this.isTakeAway, store: this.store, immediateTA: this.immediateTA };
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
    if (this.bookingSubscription) this.bookingSubscription.unsubscribe();
    this.events.unsubscribe('recommendedItemClick');
  }


  onImageLoad(e) {
    e.target.className = "background-secondary";
  }

  collpase(category) {
    category.collapsed = !category.collapsed;
    if (!category.collapsed) {
      let lastItem = category.items[category.items.length - 1];
      if (lastItem) {
        setTimeout(() => {
          let y = document.getElementById(lastItem.id);
          y.scrollIntoView()
        }, 100);
      }
    }
  }

}
