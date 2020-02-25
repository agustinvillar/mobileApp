import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, Platform } from 'ionic-angular';
import { CartPage } from "../cart/cart";
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import { CartProvider } from "../../providers/cart/cart";
import { ItemProvider } from "../../providers/item/item";
import { WheelSelector } from '@ionic-native/wheel-selector';
import Swal from 'sweetalert2'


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
    public itemProvider: ItemProvider) {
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
    this.nav.pop();   
  }

  showConfirmation() {
    Swal({
      title: 'Listo!',
      text: "Plato agregado al pedido.",
      type: 'success',
      showCancelButton: true,
      showConfirmButton: true,
      cancelButtonColor: '#4abdac',
      confirmButtonColor: '#f14c13',
      allowOutsideClick: false,
      cancelButtonText: 'Ver Pedido',
      confirmButtonText: 'Ok',
      buttonsStyling: false,
      confirmButtonClass: 'customSwalBtnRed roundedButton',
      cancelButtonClass: 'customSwalBtnGreen roundedButton'
    }).then((result) => {
      if (result.value) {
        this.nav.pop();
      }
      else {
        this.nav.push(CartPage, {
          isTakeAway: this.isTakeAway,
          store: this.store,
          isBooking: this.isBooking,
          bookingRef: this.bookingRef
        });
      }
    });
  }

  // check si el plato sigue activo
  checkAvailableItem() {
    this.itemProvider.get(this.item.id).subscribe(
      it => {
        if (!it.isActive) {
          Swal({
            type: 'warning',
            title: '¡Aviso!',
            html: 'El plato está momentáneamente no disponible.' +
              '<br><br><div class="swalButtonContainer">' +
              '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'Ok' + '</button>' +
              '</div>',
            showConfirmButton: false
          });
          let btn = document.getElementById("btnGiveOptionsOk");
          btn.addEventListener("click", (e: Event) => {
            Swal.close();
            this.nav.pop();
          });
        }
      }
    );
  }
}
