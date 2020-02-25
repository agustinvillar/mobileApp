import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, Platform } from 'ionic-angular';
import { CartPage } from "../cart/cart";
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import { CartProvider } from "../../providers/cart/cart";
import { ItemProvider } from "../../providers/item/item";
import { WheelSelector } from '@ionic-native/wheel-selector';
import Swal from 'sweetalert2'

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-item',
  templateUrl: 'item.html'
})
export class ItemPage {
  item: Item;
  size: number;
  enteredSwal: boolean = false;
  store: Store;
  categoryPicture: any;
  isTakeAway: any;
  isBooking: any;
  bookingRef: any;
  quantity: number = 1;

  jsonData = {
    numbers: [
      { description: "1" },
      { description: "2" },
      { description: "3" },
      { description: "4" },
      { description: "5" },
      { description: "6" },
      { description: "7" },
      { description: "8" },
      { description: "9" },
      { description: "10" }
    ]
  };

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

  // add item to cart
  addCart() {
    this.platform.registerBackButtonAction(() => {
      prompt.dismiss();
      Swal.close();
    })
    let prompt = this.alertController.create({
      title: 'Cantidad',
      message: "",
      inputs: [
        {
          name: 'quantity',
          value: '1',
          type: 'number',
        },
      ],
      buttons: [
        {
          text: 'Cancelar',
          handler: data => {
          }
        },
        {
          text: 'Confirmar',
          handler: data => {
            let valid = new RegExp(/^[0-9]+$/);
            if (valid.test(data.quantity)) {
              if (Number(data.quantity) < 100 && Number(data.quantity) > 0) {
                let variations = [];
                let size = this.size == undefined ? null : this.item.sizes[this.size];
                this.item.variations.forEach(vr => {
                  if (vr.checked) {
                    variations.push(vr);
                  }
                });
                // add item to cart
                this.cartProvider.addItem(this.item, parseInt(data.quantity), this.store, size, variations);
                // then alert to user
                this.enteredSwal = true;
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
              else{
                prompt.setMessage('Ingrese una cantidad entre 1 y 99');
                return false;
              }
            }
            else {
              prompt.setMessage('Ingrese una cantidad valida');
              return false;
            }
          }
        }
      ]
    });
    prompt.present();
    prompt.onDidDismiss(() => {
      if (this.enteredSwal == false) {
        this.platform.registerBackButtonAction(() => {
          this.nav.pop();
        })
      }
      if (this.enteredSwal) {
        this.platform.registerBackButtonAction(() => {
          Swal.close(() => {
            this.platform.registerBackButtonAction(() => {
              this.nav.pop();
            })
          })
        })
      }
    })
  }
  newAddCart() {

    this.selector.show({
      title: "How Many?",
      items: [
        this.jsonData.numbers
      ],
    }).then(
      result => {
        let variations = [];
        let size = this.size == undefined ? null : this.item.sizes[this.size];

        this.item.variations.forEach(vr => {
          if (vr.checked) {
            variations.push(vr);
          }
        });
        // add item to cart
        this.cartProvider.addItem(this.item, parseInt(result[0].description), this.store, size, variations);
        // then alert to user
        let alert = this.alertController.create({
          title: 'Listo',
          message: 'Plato agregado al pedidoxd',
          buttons: [
            {
              text: 'Pedido',
              handler: data => {
                this.nav.push(CartPage, {
                  isTakeAway: this.isTakeAway,
                  store: this.store,
                  bookingRef: this.bookingRef,
                  isBooking: this.isBooking
                });
              }
            },
            {
              text: 'OK',
              handler: data => {
                this.nav.pop();
              }
            }
          ]
        });
        alert.present();
      },
      err => console.log('Error: ', err)
    );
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
