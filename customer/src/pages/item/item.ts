import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, Platform } from 'ionic-angular';
import { CartPage } from "../cart/cart";
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import { CartProvider } from "../../providers/cart/cart";
import { ItemProvider } from "../../providers/item/item";
import { WheelSelector } from '@ionic-native/wheel-selector';
import Swal from 'sweetalert2'
import { DishOptions } from '../../models/dishOptions';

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
  enteredSwal: boolean = false;
  store: Store;
  categoryPicture: any;
  isTakeAway: any;
  isBooking: any;
  bookingRef: any;
  slectedOptions: any;
  optionsToSave: any;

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
    console.log(this.item);
    this.slectedOptions = [];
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
                if (this.updateOptions()) {
                  this.cartProvider.addItem(this.item, parseInt(data.quantity), this.store, this.optionsToSave);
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
                // add item to cart
              }
              else {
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
        // add item to cart
        this.updateOptions();
        this.cartProvider.addItem(this.item, parseInt(result[0].description), this.store, this.optionsToSave);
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

  selectItems(index) {
    try {
      if (this.item.options[index].selectMultiple) {
        if (this.slectedOptions[index].length < this.item.options[index].selectMinQty) {
          this.slectedOptions[index] = {};
          throw "La cantidad minima para seleccionar es de " + this.item.options[index].selectMinQty;
        }
        if (this.slectedOptions[index].length > this.item.options[index].selectMaxQty) {
          this.slectedOptions[index] = {};
          throw "La cantidad maxima para seleccionar es de " + this.item.options[index].selectMaxQty;
        }
      }
    } catch (err) {
      this.errorSwal(err);
    }
  }

  updateOptions() {
    let item;
    let min = 1;
    this.optionsToSave = [];
    for (let i = 0; i < this.item.options.length; i++) {
      item = this.item.options[i];
      if (!item.optionalSelect && (!this.slectedOptions[i] || !this.slectedOptions[i].length)) {
        if (item.selectMinQty) {
          min = item.selectMinQty;
        }
        this.errorSwal("Debe elegir al menos " + min + " item/s en la opcion " + item.title);
        return false;
      } else if (this.slectedOptions[i]) {
        let item = this.slectedOptions[i];
        if (this.slectedOptions[i].length) {
          for (let j = 0; j < this.slectedOptions[i].length; j++) {
            item = this.slectedOptions[i][j];
            if(item.name!='ninguno'){
              this.optionsToSave.push(item);
            }
          }
        } else {
          this.optionsToSave.push(item);
        }
      }
    }
    return true;
  }

  // getPreviousSelectedAndInitializeAray() {
  //   this.optionsToSave = [];
  //   for (let option of this.item.options) {
  //     this.optionsToSave.push({
  //       title: option.title,
  //       optionalSelect: option.optionalSelect,
  //       selectMultiple: option.selectMultiple,
  //       selectMaxQty: option.selectMaxQty,
  //       selectMinQty: option.selectMinQty,
  //       options: [],
  //     })
  //   }
  // }

  errorSwal(error) {
    Swal({
      type: 'error',
      title: 'Error',
      html: error +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById("btnGiveOptionsAccept");
    btn3.addEventListener("click", (e: Event) => {
      Swal.close();
    });
    return;
  }
}
