import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { CartPage } from "../cart/cart";
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import { CartProvider } from "../../providers/cart/cart";
import { WheelSelector } from '@ionic-native/wheel-selector';
import Swal from 'sweetalert2'
declare let swal: any;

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
  store: Store;
  categoryPicture: any;
  isTakeAway:any;
  isBooking: any;
  bookingRef: any;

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
              public cartProvider: CartProvider,private selector: WheelSelector) {
    this.item = navParams.get('item');
    this.store = navParams.get('store');
    console.log("Mi item",this.item);
    console.log(this.store);
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.categoryPicture = navParams.get('categoryPicture');
    console.log(this.categoryPicture);
    this.isBooking = navParams.get('isBooking');
    this.bookingRef = navParams.get('bookingRef');

    if (this.item.images.length == 0){
      this.item.thumbnail = this.categoryPicture;
    }
  }



  // toggle favorite
  toggleFav(item) {
    item.faved = !item.faved;
  }

  // add item to cart
  addCart() {
    //   Swal({
    //   title: 'Cantidad de Unidades',
    //   type: 'question',
    //   input: 'number',
    //   // inputAttributes: {
    //   //   min: 1,
    //   //   max: 10,
    //   //   step: 1
    //   // },
    //   // inputValue: 1,
    //   confirmButtonColor: '#f14c13'
    //
    // }).then((result) => {
    //   if (result.value) {
    //     let quantity = ""+result.value;
    //     console.log(result);
    //     let variations = [];
    //     let size = this.size == undefined ? null : this.item.sizes[quantity];
    //
    //     this.item.variations.forEach(vr => {
    //     if (vr.checked) {
    //     variations.push(vr);
    //     }
    //     });
    //     console.log(result);
    //     console.log(result.value);
    //    // add item to cart
    //     this.cartProvider.addItem(this.item, parseInt(quantity), this.store, size, variations);
    //     // then alert to user
        // Swal({
        //   title: 'Listo!',
        //   text: "Plato agregado al pedido.",
        //   type: 'success',
        //   showCancelButton: true,
        //   showConfirmButton: true,
        //   cancelButtonColor: '#4abdac',
        //   confirmButtonColor: '#f14c13',
        //   cancelButtonText: 'Ver Pedido',
        //   confirmButtonText: 'Ok'
        // }).then((result) => {
        //   if (result.value) {
        //     this.nav.pop();
        //   }
        //   else{
        //     this.nav.push(CartPage,{isTakeAway: this.isTakeAway, store: this.store});
        //   }
        // })
    //   }
    // })


    let prompt = this.alertController.create({
      title: 'Cantidad',
      message: "",
      inputs: [
        {
          name: 'quantity',
          value: '1',
          type: 'number'
        },
      ],
      buttons: [
        {
          text: 'Cancelar',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Confirmar',
          handler: data => {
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
            Swal({
              title: 'Listo!',
              text: "Plato agregado al pedido.",
              type: 'success',
              showCancelButton: true,
              showConfirmButton: true,
              cancelButtonColor: '#4abdac',
              confirmButtonColor: '#f14c13',
              cancelButtonText: 'Ver Pedido',
              confirmButtonText: 'Ok'
            }).then((result) => {
              if (result.value) {
                this.nav.pop();
              }
              else{
                this.nav.push(CartPage,{
                  isTakeAway: this.isTakeAway,
                  store: this.store,
                  isBooking: this.isBooking,
                  bookingRef: this.bookingRef
                  });
              }
            });
          }
        }
      ]
    });

    prompt.present();
  }

  newAddCart() {
    this.selector.show({
     title: "How Many?",
     items: [
       this.jsonData.numbers
     ],
   }).then(
     result => {
       //console.log(result[0].description + ' at index: ' + result[0].index);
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
         message: 'Plato agregado al pedido',
         buttons: [
           {
             text: 'Pedido',
             handler: data => {
               this.nav.push(CartPage,{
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
}
