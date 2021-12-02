import { Component } from '@angular/core';
import {
  NavController,
  NavParams,
  MenuController,
  Platform,
  Events,
  ModalController,
} from 'ionic-angular';
import { TableProvider } from '../../providers/table/table';
import { Item } from '../../models/item';
import { CartPage } from '../cart/cart';
import { DocumentReference } from '@firebase/firestore-types';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Cart } from '../../models/cart';
import { CartProvider } from '../../providers/cart/cart';
import { StoreProvider } from '../../providers/store/store';
import { Subscription } from 'rxjs';
import { ItemProvider } from '../../providers/item/item';
import { ItemPage } from '../item/item';
import { SwalProvider } from '../../providers/swal/swal';
import { HomePage } from '../home/home';
import { LoadingProvider } from '../../providers/loading/loading';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import {
  DEFAULT_IMG_PLACEHOLDER,
  CATEGORY_ROUTE,
  DEFAULT_ITEM_THUMB,
  ITEM_DESCRIPTION_LENGTH,
  DEFAULT_CUSTOM_CAT_IMG,
} from '../../providers/constants';
import { CategoryProvider } from '../../providers/category/category';
import { BookingProvider } from '../../providers/booking/booking';
import * as Enums from '../../providers/enums';
import { ERROR_BOOKING_WAS_CANCELED } from '../../providers/errors';
import { CategoryPromotions } from '../../models/categoryPromotions';
import { RestoMenu } from '../../models/restoMenu';
import { PreLoadedMenu } from '../../models/preLoadedMenu';
import { RestoMenuByType } from '../../models/restoMenuByType';
import { PhotosmodalPage } from '../photosmodal/photosmodal';
import { AnalyticsProvider } from '../../providers/analytics/analytics';

@Component({
  selector: 'page-categories',
  templateUrl: 'categories.html',
})
export class CategoriesPage {
  readonly DEFAULT_IMG_PLACEHOLDER: string = DEFAULT_IMG_PLACEHOLDER;
  readonly DEFAULT_CUSTOM_CATEGORY_IMG: string = DEFAULT_CUSTOM_CAT_IMG;
  readonly DEFAULT_ITEM_THUMB: string = DEFAULT_ITEM_THUMB;
  readonly DESCRIPTION_LIMIT: number = ITEM_DESCRIPTION_LENGTH;
  readonly STORE_PHOTOS_SIZE: number = 1400;
  readonly recommendedOptions = {
    mainTitle: 'Sugerencias del restaurante:',
    showPrice: true,
  };

  store: any;
  menuCategories: any;
  isTakeAway: boolean = false;
  isBooking: boolean;
  bookingRef: DocumentReference;
  tableOpeningFamily: TableOpeningFamily;
  storeIdForDemo: any;
  cart: Cart;
  public alertPresented: any;
  subscription: Subscription;
  categoryRoute = CATEGORY_ROUTE;
  menu: Array<{
    name: string;
    fileName: string;
    items: Array<Item>;
    promotion: Array<CategoryPromotions>;
    collapsed: boolean;
    id: string;
  }> = [];
  categoryItemsSubscription: Array<Subscription> = new Array<Subscription>();
  bookingSubscription: Subscription;
  storeId: string;
  immediateTA?: boolean;
  restoMenu: RestoMenu;
  allMenus: Array<PreLoadedMenu>;
  prevMenu: any;
  itemSubscription: Subscription;
  allItems: Array<Item>;
  auxSubscription: Subscription;

  constructor(
    public nav: NavController,
    public navParams: NavParams,
    public itemProvider: ItemProvider,
    public tableProvider: TableProvider,
    public menuCtrl: MenuController,
    public platform: Platform,
    public cartProvider: CartProvider,
    public storeProvider: StoreProvider,
    public loadingProvider: LoadingProvider,
    private swalProvider: SwalProvider,
    public commonCodeProvider: CommonCodeProvider,
    public categoryProvider: CategoryProvider,
    public bookingProvider: BookingProvider,
    public events: Events,
    private modalCtrl: ModalController,
    private analyticsProvider: AnalyticsProvider
  ) {
    this.alertPresented = false;
    this.cart = this.cartProvider.get();
    this.store = this.navParams.get('store');
    this.storeId = this.store.id || this.cart.store.id;
    if (this.cart.store && this.cart.store.id != this.storeId) {
      this.cartProvider.clearCart();
      this.cart = this.cartProvider.get();
    }

    if (this.store) {
      this.analyticsProvider.trackPage('CategoriesPage - ' + this.store.name);
    }

    this.isTakeAway = this.navParams.get('isTakeAway');
    this.immediateTA = this.navParams.get('immediateTA');
    this.isBooking = this.navParams.get('isBooking')
      ? this.navParams.get('isBooking')
      : false;
    this.tableOpeningFamily = this.navParams.get('tableOpeningFamily');
    this.bookingRef = this.navParams.get('bookingRef');
    this.storeIdForDemo = 1;
    menuCtrl.enable(false);

    this.itemSubscription = this.itemProvider
      .subToStoreItems(this.store.id)
      .subscribe(async (res) => {
        this.allItems = res;
      });
    this.categoryItemsSubscription.push(this.itemSubscription);
    if (this.bookingRef) {
      this.bookingSubscription = this.bookingProvider.bookingsSubject.subscribe(
        (res) => {
          let books: any = res;
          let found = books.find((b) => {
            return this.bookingRef == b.id;
          });
          if (found && found.bookingState == Enums.bookingStatus.Cancelada) {
            this.swalProvider.showInfo(ERROR_BOOKING_WAS_CANCELED, 'error');
            this.nav.popToRoot();
          }
        }
      );
    }
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showIsEditingError();
      this.cartProvider.emptyCart();
      this.nav.popToRoot();
    }
  }

  async initItemsSubs() {
    if (this.allItems.length === 0) {
      return;
    }
    if (!this.menu || this.menu.length == 0) {
      if (this.restoMenu) {
        try {
          let menu;
          let items;
          let category;
          let loadedItems;
          let existsInPreMenu;
          let canCollapse = this.store.collapseCategories;
          let promotions;
          menu = this.evaluateRestoMenu();
          let categories = await this.categoryProvider.returnAllCats(
            this.store.id
          );
          this.menu = [];
          this.menuCategories = menu.categories;
          for (let cat of menu.categories) {
            promotions = null;
            items = [];
            category = categories.find((c) => {
              return c.id == cat.catId;
            });
            if (
              (this.isBooking || this.tableOpeningFamily) &&
              cat.promotions &&
              cat.promotions.activated &&
              cat.promotions.table
            )
              promotions = cat.promotions;
            else if (
              (this.isTakeAway || this.immediateTA) &&
              cat.promotions &&
              cat.promotions.activated &&
              cat.promotions.takeAway
            )
              promotions = cat.promotions;
            else if (
              (this.isBooking || this.tableOpeningFamily) &&
              this.store.generalPromotion &&
              this.store.generalPromotion.activated &&
              this.store.generalPromotion.table
            )
              promotions = this.store.generalPromotion;
            else if (
              (this.isTakeAway || this.immediateTA) &&
              this.store.generalPromotion &&
              this.store.generalPromotion.activated &&
              this.store.generalPromotion.takeAway
            )
              promotions = this.store.generalPromotion;
            items = this.itemProvider.loadAllItems(
              items,
              cat.items,
              this.allItems,
              this.store
            );
            this.calculatePriceIfDiscount(items, promotions);
            if (category) {
              if (items && items.length > 0) {
                existsInPreMenu = false;
                loadedItems = true;
                if (this.prevMenu) {
                  existsInPreMenu = this.prevMenu.find((menuCat) => {
                    return menuCat.id == category.id;
                  });
                }
                this.menu.push({
                  id: category.id,
                  name: category.name,
                  fileName: category.fileName
                    ? this.categoryRoute + category.fileName
                    : this.DEFAULT_CUSTOM_CATEGORY_IMG,
                  items: items,
                  promotion: promotions ? promotions : null,
                  collapsed: existsInPreMenu
                    ? existsInPreMenu.collapsed
                    : canCollapse,
                });
              }
            }
          }
          if (!loadedItems) await this.loadTraditionalMenu();
          this.menu.length == 0
            ? await this.loadTraditionalMenu()
            : this.hideLoader();
          this.prevMenu = this.menu;
        } catch (err) {
          this.analyticsProvider.logEvent(
            'err_loadCustomMenu',
            'CATEGORIES'
          );
          await this.loadTraditionalMenu();
        }
      } else {
        await this.loadTraditionalMenu();
      }
    } else {
      this.hideLoader();
    }
  }

  async loadTraditionalMenu() {
    this.menu = [];
    let existsInPreMenu;
    let canCollapse = this.store.collapseCategories;
    await this.categoryProvider.returnAllCats(this.store.id);
    let categoryStoreArray = this.commonCodeProvider.cloneArray(
      this.store.categoryStore
    );
    let promotions;
    categoryStoreArray = this.store.categoryStore.filter((cat) => {
      return cat.isActive != false;
    });
    for (let category of categoryStoreArray) {
      promotions = null;
      if (
        (this.isBooking || this.tableOpeningFamily) &&
        category.promotions &&
        category.promotions.activated &&
        category.promotions.table
      )
        promotions = category.promotions;
      else if (
        (this.isTakeAway || this.immediateTA) &&
        category.promotions &&
        category.promotions.activated &&
        category.promotions.takeAway
      )
        promotions = category.promotions;
      else if (
        (this.isBooking || this.tableOpeningFamily) &&
        this.store.generalPromotion &&
        this.store.generalPromotion.activated &&
        this.store.generalPromotion.table
      )
        promotions = this.store.generalPromotion;
      else if (
        (this.isTakeAway || this.immediateTA) &&
        this.store.generalPromotion &&
        this.store.generalPromotion.activated &&
        this.store.generalPromotion.takeAway
      )
        promotions = this.store.generalPromotion;
      let items = this.allItems
        .sort((a, b) => {
          return a.name.localeCompare(b.name, undefined, {
            numeric: true,
            sensitivity: 'base',
          });
        })
        .filter((item) => {
          return (
            item.categoryId == category.categoryId ||
            (item.categoryId == category.id && item.isActive)
          );
        });
      if (items.length > 0) {
        this.calculatePriceIfDiscount(items, promotions);
        if (this.prevMenu) {
          existsInPreMenu = this.prevMenu.find((menuCat) => {
            return menuCat.id == category.id;
          });
        }
        this.menu.push({
          id: category.id,
          name: category.name,
          fileName: category.fileName
            ? this.categoryRoute + category.fileName
            : this.DEFAULT_CUSTOM_CATEGORY_IMG,
          items: items,
          promotion: promotions,
          collapsed: existsInPreMenu ? existsInPreMenu.collapsed : canCollapse,
        });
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
      let findMenu = this.allMenus.find((m) => {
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
    if (this.auxSubscription) this.auxSubscription.unsubscribe();
    this.analyticsProvider.logEvent('mn_productSelect', 'CATEGORIES');
    this.nav.push(ItemPage, {
      item: item,
      store: this.store,
      isTakeAway: this.isTakeAway,
      immediateTA: this.immediateTA,
      isBooking: this.isBooking,
      bookingRef: this.bookingRef,
      tableOpeningFamily: this.tableOpeningFamily,
    });
  }

  ionViewDidEnter() {
    this.platform.registerBackButtonAction(() => {
      let view = this.nav.getActive();
      if (view.component.name == 'CategoriesPage') {
        if (this.cart.total > 0) {
          this.confirmLeaving();
        } else {
          if (this.nav.canGoBack()) {
            this.nav.pop();
          }
        }
      }
    });
    this.events.subscribe('recommendedItemClick', (item) => {
      this.auxSubscription = this.itemProvider
        .get(item.itemId)
        .subscribe((it) => {
          it.price = item.price;
          it.discountCalculated = true;
          this.viewItem(it);
        });
    });
    this.loadingProvider.present();
    this.subscription = this.storeProvider.storesSubject.subscribe(
      async (res) => {
        let restoExist = res.find((sto) => {
          return sto.id == this.storeId;
        });
        if (restoExist) {
          this.store = restoExist;
          let aux: any = await this.storeProvider.getRestoMenusOnce(
            this.store.id
          );
          this.restoMenu = aux;
          aux = await this.storeProvider.getPreLoadedMenusOnce(this.store.id);
          this.allMenus = aux ? aux.menu : null;
          this.checkIfItsEditing(restoExist);
          if (this.itemSubscription) this.itemSubscription.unsubscribe();
          this.itemSubscription = null;
          this.initItemsSubs();
          await this.getResizedPhotos();
        } else {
          this.loadingProvider.dismiss();
          this.nav.push(HomePage);
        }
      }
    );
    this.platform.registerBackButtonAction(() => {
      let view = this.nav.getActive();
      if (view.component.name == 'CategoriesPage') {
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
    if (this.itemSubscription) this.itemSubscription.unsubscribe;
    this.itemSubscription = null;
    if (
      this.categoryItemsSubscription &&
      this.categoryItemsSubscription.length > 0
    ) {
      for (let sub of this.categoryItemsSubscription) {
        sub.unsubscribe();
      }
      this.categoryItemsSubscription = [];
    }
  }

  async confirmLeaving() {
    const swal = await this.swalProvider.showClearCart();
    if (swal.value) {
      this.cartProvider.emptyCart();
      this.nav.pop();
    }
  }

  openPhotosModal() {
    const modalPhoto = this.modalCtrl.create(PhotosmodalPage, {
      store: this.store,
    });
    modalPhoto.present();
  }

  goToCart() {
    let data = {
      isTakeAway: this.isTakeAway,
      store: this.store,
      immediateTA: this.immediateTA,
    };
    if (this.isTakeAway) {
      if (this.isBooking) {
        data['isBooking'] = true;
        data['bookingRef'] = this.bookingRef;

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
    this.swalProvider.showInfo('Enviarémos un mozo a su mesa!', 'info');
  }

  getCategoryPhoto(item: Item) {
    if (item.categoryFilters && item.categoryFilters.length > 0) {
      let aux = item.categoryFilters;
      item.thumbnail = aux.pop().photo;
      return item.thumbnail;
    } else {
      item.thumbnail = 'assets/img/ionic.png';
      return item.thumbnail;
    }
  }

  ionViewWillLeave() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    if (this.bookingSubscription) this.bookingSubscription.unsubscribe();
    this.events.unsubscribe('recommendedItemClick');
  }

  async ionViewWillEnter() {
    if (this.store) this.store.resizedPhotos = [];
  }

  async getResizedPhotos() {
    this.store.resizedPhotos = [];
    if (this.store && this.store.photos) {
      for (let i = 0; i < this.store.photos.length; i++) {
        const photo = this.store.photos[i];
        const resizedPhoto = await this.commonCodeProvider.getResizedImg(
          photo,
          this.STORE_PHOTOS_SIZE
        );
        this.store.resizedPhotos.push({
          resized: resizedPhoto,
          original: photo,
        });
      }
    }
  }

  onImageLoad(e) {
    e.target.className = 'background-secondary';
  }

  collpase(category) {
    category.collapsed = !category.collapsed;
    if (!category.collapsed) {
      setTimeout(() => {
        let y = document.getElementById(category.id);
        if (y) y.scrollIntoView();
      }, 100);
    }
  }

  calculatePriceIfDiscount(items, promotion) {
    for (let item of items) {
      if (
        (this.isBooking || this.tableOpeningFamily) &&
        item.promotions &&
        item.promotions.activated &&
        item.promotions.table
      ) {
        item.priceWithDiscount = (
          item.price -
          (Number(item.promotions.discount.replace('%', '')) * item.price) / 100
        ).toFixed(2);
        item.priceWithDiscountTA = item.priceTA;
      } else if (
        (this.isTakeAway || this.immediateTA) &&
        !this.isBooking &&
        item.promotions &&
        item.promotions.activated &&
        item.promotions.takeAway
      ) {
        item.priceWithDiscount = item.price;
        item.priceWithDiscountTA = (
          item.priceTA -
          (Number(item.promotions.discount.replace('%', '')) * item.priceTA) /
            100
        ).toFixed(2);
      } else if (promotion) {
        if (
          (this.isBooking || this.tableOpeningFamily) &&
          promotion.activated &&
          promotion.table
        ) {
          item.priceWithDiscount = (
            item.price -
            (Number(promotion.discount.replace('%', '')) * item.price) / 100
          ).toFixed(2);
          item.priceWithDiscountTA = item.priceTA;
        } else if (
          (this.isTakeAway || this.immediateTA) &&
          !this.isBooking &&
          promotion.activated &&
          promotion.takeAway
        ) {
          item.priceWithDiscount = item.price;
          item.priceWithDiscountTA = (
            item.priceTA -
            (Number(promotion.discount.replace('%', '')) * item.priceTA) / 100
          ).toFixed(2);
        }
      } else {
        item.priceWithDiscount = item.price;
        item.priceWithDiscountTA = item.priceTA;
      }
    }
  }
}
