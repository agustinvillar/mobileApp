import { Component } from '@angular/core';
import { NavController, NavParams, Platform, Events } from 'ionic-angular';
import { Item } from '../../models/item';
import { Store } from '../../models/store';
import { CartProvider } from '../../providers/cart/cart';
import { ItemProvider } from '../../providers/item/item';
import { SwalProvider } from '../../providers/swal/swal';
import { ItemVariable } from '../../models/itemVariable';
import { Subscription } from 'rxjs';
import { StoreProvider } from '../../providers/store/store';
import {
  ERROR_CART_ADD_ITEM_STORE,
  ERROR_BOOKING_WAS_CANCELED,
} from '../../providers/errors';
import { BookingProvider } from '../../providers/booking/booking';
import * as Enums from '../../providers/enums';
import { LoadingProvider } from '../../providers/loading/loading';
import { DEFAULT_IMG_PLACEHOLDER } from '../../providers/constants';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { PhotoViewer } from '@ionic-native/photo-viewer';
import { CartPage } from '../cart/cart';
import { Market } from '../../models/market';
import { QuantityButtonType } from '../../components/new-design/buttons/quantity-button/quantity-button';
import { AnalyticsProvider } from '../../providers/analytics/analytics';

@Component({
  selector: 'page-item',
  templateUrl: 'item.html',
})
export class ItemPage {
  readonly DEFAULT_IMG_PLACEHOLDER: string = DEFAULT_IMG_PLACEHOLDER;
  readonly ITEM_PHOTO_SIZE: number = 1400;
  recommendedOptions = { showPrice: true };

  item: Item;
  store: Store;
  isTakeAway: any;
  isBooking: any;
  immediateTA: boolean;
  marketPlace: Market;
  hasActiveOptions: boolean = false;
  itemOptions: Array<ItemVariable> = [];
  bookingRef: any;
  guestComment: string;
  quantity: number = 1;
  optionsToSave: Array<any>;
  subscription: Subscription;
  itemSubscription: Subscription;
  bookingSubscription: Subscription;
  auxSubscription: Subscription;
  hasImage: boolean;
  priceTotal: number;
  isTable: boolean;
  showRecommended: boolean = false;
  quantityButtonType = QuantityButtonType;

  constructor(
    public nav: NavController,
    public navParams: NavParams,
    public cartProvider: CartProvider,
    public platform: Platform,
    public events: Events,
    public itemProvider: ItemProvider,
    private swalProvider: SwalProvider,
    public storeProvider: StoreProvider,
    public bookingProvider: BookingProvider,
    public loadingProvider: LoadingProvider,
    private commonCodeProvider: CommonCodeProvider,
    public photoViewer: PhotoViewer,
    private analyticsProvider: AnalyticsProvider
  ) {

    this.store = this.navParams.get('store');
    this.item = this.navParams.get('item');
    this.isBooking = this.navParams.get('isBooking');
    this.bookingRef = this.navParams.get('bookingRef');
    this.immediateTA = this.navParams.get('immediateTA');
    this.marketPlace = this.navParams.get('market');
    this.isTable = this.navParams.get('tableOpeningFamily');
    this.isTakeAway = this.navParams.get('isTakeAway');


    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.analyticsProvider.logEvent(this.isTakeAway ? Enums.LogEvents.BACK_TA : Enums.LogEvents.BACK_TABLE);
        this.nav.pop();
      }
    });


    this.recommendedOptions['isTA'] = this.isTakeAway;
    this.hasImage = this.itemProvider.hasImage(this.item);
    this.itemOptions = this.commonCodeProvider.cloneArray(this.item.options);
    this.loadActiveOptionsAndQty();
    this.checkAvailableItem();

    this.subscription = this.storeProvider.storesSubject.subscribe((res) => {
      let restoExist = res.find((sto) => {
        return sto.id == this.store.id;
      });
      if (restoExist) {
        this.store = restoExist;
        this.checkIfItsEditing(restoExist);
      }
    });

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
    if (this.item) {
      this.analyticsProvider.trackPage(Enums.Views.ITEM + ' ' + this.item.name + ' - ' + this.store.name);
    }
    this.loadingProvider.dismiss();
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showIsEditingError();
      this.cartProvider.emptyCart();
      this.nav.popToRoot();
    }
  }

  async ionViewWillLoad() {
    this.loadPriceTotal();
  }

  async ionViewWillEnter() {
    if (this.item.thumbnail) {
      this.item.resizedThumbnail = await this.commonCodeProvider.getResizedImg(
        this.item.thumbnail,
        this.ITEM_PHOTO_SIZE
      );
    }
    this.events.subscribe('recommendedItemClick', (item) => {
      this.auxSubscription = this.itemProvider
        .get(item.itemId)
        .subscribe((it) => {
          it.price = item.price;
          it.discountCalculated = true;
          this.viewRecommended(it);
        });
    });
  }

  ionViewWillLeave() {
    if (this.subscription) this.subscription.unsubscribe();
    if (this.itemSubscription) this.itemSubscription.unsubscribe();
    if (this.bookingSubscription) this.bookingSubscription.unsubscribe();
    this.events.unsubscribe('recommendedItemClick');
  }

  addCart() {
    try {
      this.updateOptions();
      if (this.guestComment == undefined || this.guestComment == null) {
        this.guestComment = '';
      }
      this.updatePriceTotal();
      this.cartProvider.addItem(
        this.item,
        this.quantity,
        this.store,
        this.optionsToSave,
        this.guestComment,
        this.isTakeAway && !this.isBooking,
        this.marketPlace
      );
      this.swalProvider.showInfo(
        'Producto agregado',
        'success',
        1200,
        false,
        'swal-auto-width'
      );
      this.store.isMarket ? this.analyticsProvider.logEvent(Enums.LogEvents.ADD_DISH_MARKET) :
        this.analyticsProvider.logEvent(this.isTakeAway ? Enums.LogEvents.ADD_DISH_TA : Enums.LogEvents.ADD_DISH_TABLE);
      this.goToCart();
    } catch (error) {
      this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_ADD_ITEM);
      let errorText = '';
      error == 'ErrorCart'
        ? (errorText = ERROR_CART_ADD_ITEM_STORE)
        : (errorText = error);
      this.swalProvider.showInfo(errorText, 'error');
    }
  }

  goToCart() {
    let data = {
      isTakeAway: this.isTakeAway,
      store: this.store,
      market: this.marketPlace,
      immediateTA: this.immediateTA,
    };
    if (this.isBooking) {
      data['isBooking'] = true;
      data['bookingRef'] = this.bookingRef;
    }
    this.pushToCartAndDeleteView(data);
  }

  pushToCartAndDeleteView(data) {
    this.nav.push(CartPage, data).then(() => {
      const startIndex = this.nav.getActive().index - 1;
      this.nav.remove(startIndex, 1);
    });
  }

  updatePriceTotal() {
    this.priceTotal = this.item.price;
    if (!this.item.discountCalculated) {
      if (
        this.isTakeAway &&
        !this.isBooking &&
        !this.marketPlace &&
        this.item.priceTA &&
        this.item.priceTA > 0
      ) {
        if (this.item.priceTA == this.item.priceWithDiscountTA)
          this.priceTotal = Number(Number(this.item.priceTA).toFixed(2));
        else if (this.item.priceTA > this.item.priceWithDiscountTA)
          this.priceTotal = Number(
            Number(this.item.priceWithDiscountTA).toFixed(2)
          );
      } else if (
        (!this.isTakeAway && !this.marketPlace) ||
        this.isBooking ||
        this.isTable ||
        !this.item.priceTA ||
        this.item.priceTA <= 0
      ) {
        if (this.item.price == this.item.priceWithDiscount)
          this.priceTotal = Number(Number(this.item.price).toFixed(2));
        else if (this.item.price > this.item.priceWithDiscount)
          this.priceTotal = Number(
            Number(this.item.priceWithDiscount).toFixed(2)
          );
      } else if (this.marketPlace) {
        if (this.item.priceTA == this.item.priceWithDiscountMarket)
          this.priceTotal = Number(Number(this.item.priceTA).toFixed(2));
        else if (this.item.priceTA > this.item.priceWithDiscountMarket)
          this.priceTotal = Number(
            Number(this.item.priceWithDiscountMarket).toFixed(2)
          );
      }
    }

    this.priceTotal = Number(this.priceTotal);
    for (let i = 0; i < this.itemOptions.length; i++) {
      const options = this.itemOptions[i];
      if (options.selectMultiple) {
        for (let n = 0; n < options.options.length; n++) {
          const option = options.options[n];
          if (options.allowsRepetition) {
            if (option.qty > 0 && Number(option.price) > 0) {
              this.priceTotal += Number(
                (Number(option.price) * option.qty).toFixed(2)
              );
            }
          } else {
            if (option.checked) {
              this.priceTotal += Number(Number(option.price).toFixed(2));
            }
          }
        }
      } else if (options.selectedUnique) {
        this.priceTotal += Number(
          Number(options.selectedUnique.price).toFixed(2)
        );
      }
    }
    Number((this.priceTotal *= Number(this.quantity)).toFixed(2)).toFixed(2);
  }

  // check si el plato sigue activo
  checkAvailableItem() {
    this.itemSubscription = this.itemProvider
      .get(this.item.id)
      .subscribe((it) => {
        if (!it.isActive) {
          this.swalProvider.showInfo(
            'El plato está momentáneamente no disponible',
            'error'
          );
          this.cartProvider.refreshCart();
          this.nav.pop();
        } else {
          let hasCategory = false;
          for (
            let index = 0;
            index < this.store.categoryStore.length;
            index++
          ) {
            if (
              this.store.categoryStore[index].id == it.id ||
              this.store.categoryStore[index].id == it.categoryId
            ) {
              if (this.store.categoryStore[index].isActive == false) {
                this.swalProvider.showInfo(
                  'El plato está momentáneamente no disponible',
                  'error'
                );
                this.cartProvider.refreshCart();
                this.nav.pop();
              }
              hasCategory = true;
            }
          }
          if (!hasCategory) {
            this.swalProvider.showInfo(
              'El plato está momentáneamente no disponible',
              'error'
            );
            this.cartProvider.refreshCart();
            this.nav.pop();
          }
        }
      });
  }

  updateOptions() {
    let option;
    this.optionsToSave = [];
    if (this.itemOptions) {
      for (let i = 0; i < this.itemOptions.length; i++) {
        option = this.itemOptions[i];
        this.checkOptionsRestrictions(option);
        this.addSelections(option);
      }
    }
  }

  addSelections(options) {
    if (options.selectedUnique) {
      this.optionsToSave.push({
        name: options.selectedUnique.name,
        price: Number(options.selectedUnique.price),
        priceWithoutDiscount: Number(options.selectedUnique.priceWithoutDiscount),
        softId: options.selectedUnique.softId || '',
        qty: 1,
      });
    } else {
      options.options.forEach((option) => {
        if (option.qty > 0) {
          this.optionsToSave.push({
            name: option.name,
            price: Number(option.price),
            priceWithoutDiscount: Number(option.priceWithoutDiscount),
            softId: option.softId || '',
            qty: option.qty,
          });
        }
      });
    }
  }

  loadPriceTotal() {
    if (!this.item.discountCalculated) {
      if (
        this.isTakeAway &&
        !this.marketPlace &&
        !this.isBooking &&
        this.item.priceTA &&
        this.item.priceTA > 0
      ) {
        if (this.item.priceTA > this.item.priceWithDiscountTA)
          this.priceTotal = Number(
            Number(this.item.priceWithDiscountTA).toFixed(2)
          );
        else this.priceTotal = Number(Number(this.item.priceTA).toFixed(2));
      } else if (!this.isTakeAway && (this.isBooking || this.isTable)) {
        if (this.item.price > this.item.priceWithDiscount)
          this.priceTotal = Number(
            Number(this.item.priceWithDiscount).toFixed(2)
          );
        else this.priceTotal = Number(Number(this.item.price).toFixed(2));
      } else if (this.marketPlace) {
        if (this.item.priceTA > this.item.priceWithDiscountMarket)
          this.priceTotal = Number(
            Number(this.item.priceWithDiscountMarket).toFixed(2)
          );
        else this.priceTotal = Number(Number(this.item.priceTA).toFixed(2));
      } else {
        if (this.item.price > this.item.priceWithDiscount)
          this.priceTotal = Number(
            Number(this.item.priceWithDiscount).toFixed(2)
          );
        else this.priceTotal = Number(Number(this.item.price).toFixed(2));
      }
    } else {
      this.priceTotal = this.item.price;
    }
  }

  viewItemPhoto(itemThumb) {
    if (itemThumb)
      this.photoViewer.show(itemThumb, undefined, { share: false });
  }

  checkOptionsRestrictions(option: ItemVariable) {
    let num;
    option.selectMultiple
      ? option.fixedQty
        ? (num = option.fixedQty)
        : option.selectMinQty
          ? (num = option.selectMinQty)
          : (num = 1)
      : (num = 1);
    const itemStr = num > 1 ? 'items' : 'ítem';
    let aux;
    if (
      (option.active == undefined || option.active) &&
      !option.selectedUnique
    ) {
      let qty = this.countSelected(option.options);
      if (!option.optionalSelect) {
        if (qty < num) {
          throw (
            `Debes seleccionar al menos ${num} ${itemStr} de '` +
            option.title +
            `'`
          );
        }
        aux = option.selectMinQty;
        if (option.selectMinQty && aux != '' && qty < option.selectMinQty) {
          throw (
            'Debes seleccionar al menos ' +
            option.selectMinQty +
            " ítem/s de '" +
            option.title +
            "'"
          );
        }
        aux = option.fixedQty;
        if (option.fixedQty && aux != '' && qty < option.fixedQty) {
          throw (
            'Debes seleccionar ' +
            option.fixedQty +
            " ítem/s de '" +
            option.title +
            "'"
          );
        }
      }

      if (option.selectMaxQty && qty > option.selectMaxQty) {
        throw (
          'No puede seleccionar más de ' +
          option.selectMaxQty +
          "' ítem/s de '" +
          option.title +
          "'"
        );
      }
    }
  }

  countSelected(options) {
    let num = 0;
    for (let opt of options) {
      num += opt.qty ? opt.qty : 0;
    }
    return num;
  }

  async viewRecommended(recommended) {
    if (this.auxSubscription) this.auxSubscription.unsubscribe();
    this.loadingProvider.present();
    await this.nav.pop();
    this.nav.push(ItemPage, {
      item: recommended,
      store: this.store,
      isTakeAway: this.isTakeAway,
      isBooking: this.isBooking,
      bookingRef: this.bookingRef,
    });
  }

  loadActiveOptionsAndQty() {
    for (let opt of this.itemOptions) {
      if (opt.active || opt.active == undefined) {
        this.hasActiveOptions = true;
      }
      if (opt.selectMultiple) {
        let max = this.optionQuantityToSelect(opt);
        opt.maxNumQty = max == 0 ? opt.options.length : max;
        opt.selectedSoFar = 0;
        for (let op of opt.options) {
          op.qty = 0;
        }
      }
    }
  }

  optionQuantityToSelect(option) {
    let num = 0;
    if (option.fixedQty) num = option.fixedQty;
    if (option.selectMaxQty && option.selectMaxQty != '')
      num = option.selectMaxQty;
    return num;
  }

  addOption(opt, option) {
    if (this.canAddOption(opt, option)) {
      opt.qty++;
      option.selectedSoFar++;
      this.updatePriceTotal();
    }
  }

  removeOption(opt, option) {
    if (opt.qty > 0) {
      opt.qty--;
      option.selectedSoFar--;
      this.updatePriceTotal();
    }
  }

  addRemoveToList(event, opt, option) {
    try {
      event.checked
        ? this.addOption(opt, option)
        : this.removeOption(opt, option);
    } catch (error) {
      event.checked = false;
      this.swalProvider.showInfo(error, 'error');
    }
  }

  canAddOption(opt, option) {

    if (option.selectedSoFar >= option.maxNumQty) {
      return false;
    } else if (!option.allowsRepetition && opt.qty > 1) {
      return false;
    }
    return true;
  }
}
