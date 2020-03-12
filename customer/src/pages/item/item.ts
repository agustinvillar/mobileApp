import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, Platform } from 'ionic-angular';
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import { CartProvider } from "../../providers/cart/cart";
import { ItemProvider } from "../../providers/item/item";
import { WheelSelector } from '@ionic-native/wheel-selector';
import Swal from 'sweetalert2'
import { SwalProvider } from '../../providers/swal/swal';


@Component({
  selector: 'page-item',
  templateUrl: 'item.html'
})
export class ItemPage {
  item: Item;
  size: number;
  store: Store;
  categoryPicture: any;
  isTakeAway: any;
  isBooking: any;
  bookingRef: any;
  quantity: number = 1;

  constructor(public nav: NavController, public alertController: AlertController, public navParams: NavParams,
    public cartProvider: CartProvider, private selector: WheelSelector, public platform: Platform,
    public itemProvider: ItemProvider, private swalProvider: SwalProvider) {
    this.item = navParams.get('item');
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
    let variations = [];
    let size = this.size == undefined ? null : this.item.sizes[this.size];
    this.item.variations.forEach(vr => {
      if (vr.checked) {
        variations.push(vr);
      }
    });
    // add item to cart
    this.cartProvider.addItem(this.item, this.quantity, this.store, size, variations);
    this.swalProvider.showInfo('Plato agregado', 'success', 1200, false, false);
    this.nav.pop();   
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
}
