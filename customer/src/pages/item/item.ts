import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, Platform } from 'ionic-angular';
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import { CartProvider } from "../../providers/cart/cart";
import { ItemProvider } from "../../providers/item/item";
import { SwalProvider } from '../../providers/swal/swal';
import { ItemVariable } from '../../models/itemVariable';
import { ItemVariableDetail } from '../../models/itemVariableDetail';
import { Subscription } from 'rxjs';
import { StoreProvider } from '../../providers/store/store';
import { ERROR_CART_ADD_ITEM_STORE, ERROR_BOOKING_WAS_CANCELED } from '../../providers/errors';
import { BookingProvider } from '../../providers/booking/booking';
import * as Enums from '../../providers/enums';
import { LoadingProvider } from '../../providers/loading/loading';
import { DEFAULT_IMG_PLACEHOLDER } from "../../providers/constants";
import { CategoryProvider } from '../../providers/category/category';


@Component({
  selector: 'page-item',
  templateUrl: 'item.html'
})
export class ItemPage {
  readonly RECOMMENDED_QUANTITY: number = 5;
  readonly DEFAULT_IMG_PLACEHOLDER: string = DEFAULT_IMG_PLACEHOLDER;

  item: Item;
  store: Store;
  categoryPicture: any;
  isTakeAway: any;
  isBooking: any;
  hasActiveOptions: boolean = false;
  bookingRef: any;
  guestComment: string;
  quantity: number = 1;
  selectedOptions: any;
  optionsToSave: Array<ItemVariableDetail>;
  subscription: Subscription;
  itemSubscription: Subscription;
  bookingSubscription: Subscription;
  hasImage: boolean;
  priceTotal: number;
  recommendedItems: Array<Item> = [];  

  constructor(public nav: NavController, public alertController: AlertController, public navParams: NavParams,
    public cartProvider: CartProvider, public platform: Platform,
    public itemProvider: ItemProvider, private swalProvider: SwalProvider, public storeProvider: StoreProvider,
    public bookingProvider: BookingProvider, public loadingProvider: LoadingProvider, private categoryProvider: CategoryProvider) {
    this.loadingProvider.dismiss();
    this.item = navParams.get('item');
    this.hasImage = this.itemProvider.hasImage(this.item);
    for (let opt of this.item.options) {
      if (opt.active || opt.active == undefined) {
        this.hasActiveOptions = true;
      }
    }    
    this.initSelectedOptions();
    this.store = navParams.get('store');
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.isBooking = navParams.get('isBooking');
    this.bookingRef = navParams.get('bookingRef');
    if(this.isTakeAway && !this.isBooking && this.item.priceTA && this.item.priceTA>0){
      this.store.categoryStore.forEach(cat =>{
        if(cat.id == this.item.categoryId){
          if(cat.promotions && cat.promotions.activated){
            this.priceTotal = this.item.priceWithDiscountTA;
          }
          else{
            if(this.item.promotions && this.item.promotions.activated){
              this.priceTotal = this.item.priceWithDiscountTA
            }
            else{
              this.priceTotal = this.item.priceTA;
            }
          }
        }
    });
  }
  else{
      this.store.categoryStore.forEach(cat =>{
        if(cat.id == this.item.categoryId){
          if(cat.promotions && cat.promotions.activated){
            this.priceTotal = this.item.priceWithDiscount;
          }
          else{
            if(this.item.promotions && this.item.promotions.activated){
              this.priceTotal = this.item.priceWithDiscount
            }
            else{
              this.priceTotal = this.item.price;
            }
          }
        }
      });
    }
    this.checkAvailableItem();
    this.subscription = this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == this.store.id;
      })
      if (restoExist) {
        this.store = restoExist;
        this.checkIfItsEditing(restoExist);
      }
    });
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
    if (this.recommendedItems.length == 0) {
      this.recommendedItems = this.itemProvider.getRecommended(this.RECOMMENDED_QUANTITY, this.item);
    }
  }

  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showIsEditingError();
      this.cartProvider.emptyCart();
      this.nav.popToRoot();
    }
  }
  ionViewWillEnter() {
    this.initSelectedOptions();
  }
  ionViewWillLeave() {
    if (this.subscription) this.subscription.unsubscribe();
    if (this.itemSubscription) this.itemSubscription.unsubscribe();
    if (this.bookingSubscription) this.bookingSubscription.unsubscribe();

  }

  goBack() {
    this.nav.pop();
  }

  initSelectedOptions() {
    this.selectedOptions = [];
    if (this.item.options) {
      for (let i = 0; i < this.item.options.length; i++) {
        this.selectedOptions[i] = [];
        if (this.item.options[i].selectMultiple || this.item.options[i].optionalSelect) {
          this.item.options[i].options.forEach(opt => {
            opt.checked = false;
          })
        }
      }
    }
  }

  addQuantity() {
    if (this.quantity <= 100) {
      this.quantity++;
    }
    this.updatePriceTotal();
  }
  substractQuantity() {
    if (this.quantity > 1) {
      this.quantity--;
    }
    this.updatePriceTotal();
  }

  addCart() {
    try {
      this.updateOptions();
      if (this.guestComment == undefined || this.guestComment == null) {
        this.guestComment = '';
      }
      if(this.item.priceTA && this.item.priceTA != 0) this.item.priceTA = Number(this.item.priceTA);
      this.cartProvider.addItem(this.item, this.quantity, this.store, this.optionsToSave, this.guestComment, (this.isTakeAway && !this.isBooking));
      this.swalProvider.showInfo('Plato agregado', 'success', 1200, false, 'swal-auto-width');
      this.nav.pop();
    } catch (error) {
      let errorText = "";
      error == 'ErrorCart' ? errorText = ERROR_CART_ADD_ITEM_STORE : errorText = error;
      this.swalProvider.showInfo(errorText, 'error');
    }
  }

  multiSelectOptions(index: number, option: any) {
    if (option.checked == true) {
      this.selectedOptions[index].push(option);
    } else {
      this.selectedOptions[index] = this.selectedOptions[index].filter(function(opt) {
        return opt.name !== option.name;
      });
    }
    this.updatePriceTotal();
  }

  onlyOneSelectOptions(index: number, option: any, list: ItemVariableDetail[], radioBPos: number) {
    if (option.checked == true) {
      if (this.selectedOptions[index].length != 0) {
        this.selectedOptions[index].pop();
        this.selectedOptions[index].push(option);
        list.forEach(i => {
          i.checked = false;
        })
        list[radioBPos].checked = true;
      } else
        this.selectedOptions[index].push(option);
    } else {
      this.selectedOptions[index] = this.selectedOptions[index].filter(function(opt) {
        return opt.name !== option.name;
      });
      list[radioBPos].checked = false;
    }
    this.updatePriceTotal();
  }

  updatePriceTotal() {
    if(this.isTakeAway && !this.isBooking && this.item.priceTA && this.item.priceTA>0) this.priceTotal = this.item.priceTA;
    else if (!this.isTakeAway || this.isBooking || !this.item.priceTA || this.item.priceTA<=0) this.priceTotal = this.item.price;
    
    this.selectedOptions.forEach(options => {
      if (Array.isArray(options)) {
        options.forEach(option => {
          this.priceTotal += +option.price;       
        });
      }
    });
    this.priceTotal *= this.quantity;
  }

  // check si el plato sigue activo
  checkAvailableItem() {
    this.itemSubscription = this.itemProvider.get(this.item.id).subscribe(
      it => {
        if (!it.isActive) {
          this.swalProvider.showInfo('El plato está momentáneamente no disponible', 'error');
          this.cartProvider.refreshCart();
          this.nav.pop();
        }
      }
    );
  }

  updateOptions() {
    let option;
    this.optionsToSave = [];
    if (this.item.options) {
      for (let i = 0; i < this.item.options.length; i++) {
        option = this.item.options[i];
        this.checkOptionsRestrictions(option, i);
        this.addSelections(i);
      }
    }
  }

  addSelections(index: number) {
    let selectedOption = this.selectedOptions[index];

    if (Array.isArray(selectedOption)) {
      for (let j = 0; j < selectedOption.length; j++) {
        this.optionsToSave.push({
          name: selectedOption[j].name,
          price: selectedOption[j].price
        });
      }
    } else if (selectedOption) {
      this.optionsToSave.push(selectedOption);
    }
  }

  checkOptionsRestrictions(option: ItemVariable, index: number) {
    if (option.selectMultiple) {
      this.checkMultiSelectOption(option, index);
    } else if (!option.optionalSelect) {
      this.checkRequiredOption(option, index);
    }

  }

  checkRequiredOption(option: ItemVariable, index: number) {
    if (this.selectedOptions[index].length == 0 && (option.active == undefined || option.active)) {
      throw ("Debes seleccionar al menos 1 ítem de '" + option.title + "'");
    } 
  }

  checkMultiSelectOption(option: ItemVariable, index: number) {
    if (!option.optionalSelect && this.selectedOptions[index].length == 0 && (option.active == undefined || option.active)) {
      throw "Debes seleccionar al menos un ítem de '" + option.title + "'";
    }
    let aux: any = option.selectMinQty;
    if (option.selectMinQty && aux != '' &&this.selectedOptions[index].length < option.selectMinQty && (option.active==undefined || option.active)) {
      throw "Debes seleccionar al menos " + option.selectMinQty + " ítem/s de '" + option.title + "'";
    }
    aux = option.selectMaxQty;
    if (option.selectMaxQty && aux != '' && this.selectedOptions[index].length > option.selectMaxQty && (option.active==undefined || option.active)) {

      throw "No puede seleccionar más de " + option.selectMaxQty + "' ítem/s de '" + option.title + "'";
    }
  }

  viewRecommended(recommended) {
    this.loadingProvider.present();
    this.nav.pop();
    this.nav.push(ItemPage, {
      item: recommended,
      store: this.store,
      isTakeAway: this.isTakeAway,
      isBooking: this.isBooking,
      bookingRef: this.bookingRef
    })
  }

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }
}
