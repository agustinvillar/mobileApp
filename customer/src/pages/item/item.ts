import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, Platform } from 'ionic-angular';
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import { CartProvider } from "../../providers/cart/cart";
import { ItemProvider } from "../../providers/item/item";
import { SwalProvider } from '../../providers/swal/swal';


@Component({
  selector: 'page-item',
  templateUrl: 'item.html'
})
export class ItemPage {
  item: Item;
  store: Store;
  categoryPicture: any;
  isTakeAway: any;
  isBooking: any;
  bookingRef: any;
  quantity: number = 1;
  selectedOptions: any;
  optionsToSave: any;


  constructor(public nav: NavController, public alertController: AlertController, public navParams: NavParams,
    public cartProvider: CartProvider, public platform: Platform,
    public itemProvider: ItemProvider, private swalProvider: SwalProvider) {
    this.item = navParams.get('item');
    this.selectedOptions = [];
    this.store = navParams.get('store');
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.categoryPicture = navParams.get('categoryPicture');
    this.isBooking = navParams.get('isBooking');
    this.bookingRef = navParams.get('bookingRef');
    this.checkAvailableItem();

    // if (this.item.images.length == 0){
    //   this.item.thumbnail = this.categoryPicture;
    // }
  }


  goBack() {
    this.nav.pop();
  }

  addQuantity() {
    if (this.quantity <= 100) {
      this.quantity++;
    }
  }
  substractQuantity() {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  // toggle favorite
  toggleFav(item) {
    item.faved = !item.faved;
  }

  addCart() {
    try {
      this.updateOptions();
      this.cartProvider.addItem(this.item, this.quantity, this.store, this.optionsToSave);
      this.swalProvider.showInfo('Plato agregado', 'success', 1200, false, false);
      this.nav.pop();
    } catch (error) {
      this.swalProvider.showInfo(error, 'error');
    }
  }

  // check si el plato sigue activo
  checkAvailableItem() {
    this.itemProvider.get(this.item.id).subscribe(
      it => {
        if (!it.isActive) {
          this.swalProvider.showInfo('El plato está momentáneamente no disponible', 'error');          
        }
      }
    );
  }

  selectItems(index) {
    try {
      if (this.item.options[index].selectMultiple) {
        if (this.selectedOptions[index].length < this.item.options[index].selectMinQty) {
          this.selectedOptions[index] = {};
          throw "La cantidad mínima para seleccionar es de " + this.item.options[index].selectMinQty;
        }
        if (this.selectedOptions[index].length > this.item.options[index].selectMaxQty) {
          this.selectedOptions[index] = {};
          throw "La cantidad máxima para seleccionar es de " + this.item.options[index].selectMaxQty;
        }
      }
    } catch (error) {
      this.swalProvider.showInfo(error, 'error');
    }
  }

  updateOptions() {
    let item;
    let min = 1;
    this.optionsToSave = [];
    for (let i = 0; i < this.item.options.length; i++) {
      item = this.item.options[i];
      if (!item.optionalSelect && this.selectedOptions.length==0) {
        if (item.selectMultiple && item.selectMinQty) {
          min = item.selectMinQty;
        }
        throw("Debe elegir al menos " + min + " item/s en la opción " + item.title);
      } else if (this.selectedOptions[i]) {
        let item = this.selectedOptions[i];
        if (this.selectedOptions[i].length) {
          for (let j = 0; j < this.selectedOptions[i].length; j++) {
            item = this.selectedOptions[i][j];
            if(item.name!='ninguno'){
              this.optionsToSave.push(item);
            }
          }
        } else {
          this.optionsToSave.push(item);
        }
      }
    }
  }
}
