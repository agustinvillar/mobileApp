import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { CartPage } from "../cart/cart";
import { ShareAppPage } from "../shareApp/shareApp";
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import { CartProvider } from "../../providers/cart/cart";
import { WheelSelector } from '@ionic-native/wheel-selector';
import {HelpTakeAwayPage} from '../helpTakeAway/helpTakeAway';
import { HelpOpenTable } from '../helpOpenTable/helpOpenTable';
import { HelpBooking } from '../helpBooking/helpBooking';
import { HomePage } from '../home/home';
import { HelpEatOnArrival } from '../helpEatOnArrival/helpEatOnArrival';
import Swal from 'sweetalert2'
import { Cart } from '../../models/cart';
declare let swal: any;

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-help',
  templateUrl: 'help.html'
})
export class HelpPage {
  cart: Cart;
  item: Item;
  size: number;
  store: Store;
  categoryPicture: any;
  isTakeAway:any;
  constructor(public nav: NavController, public alertController: AlertController, public navParams: NavParams,
              public cartProvider: CartProvider,private selector: WheelSelector) {
                this.cart = this.cartProvider.get();
                if(this.cart.total > 0){
                  Swal({
                    title: '<strong>Tiene ordenes pendientes</strong>',
                    type: 'info',
                    html:'Debe completar las ordenes antes de salir de la pagina'+
                    '<br><br><div class="swalButtonContainer"><button id="btnSubNotiCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Salir' + '</button>' +
                    '<button id="btnSubNotiOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Ver mis ordenes' + '</button><br></div>',
                    showCancelButton: false,
                    showConfirmButton: false,
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                  });
                  let btn = document.getElementById("btnSubNotiOk");
                  btn.addEventListener("click", (e:Event) => {
                    this.nav.push(CartPage).then(cart =>{
                      this.cartProvider.get();
                    })
                    Swal.close();
                  });
                  let btn2 = document.getElementById("btnSubNotiCancel");
                  btn2.addEventListener("click", (e:Event) =>{
                    this.cartProvider.emptyCart();
                    this.nav.setRoot(HomePage);
                    Swal.close();
                  });
                }
  }

  goToShare(){
    this.nav.push(ShareAppPage);
  }

  goToHelpTakeAway(){
    this.nav.push(HelpTakeAwayPage);
  }

  goToHelpOpenTable(){
    this.nav.push(HelpOpenTable);
  }

  goToHelpBooking(){
    this.nav.push(HelpBooking);
  }

  goToHelpEatOnArrival(){
    this.nav.push(HelpEatOnArrival);
  }

}
