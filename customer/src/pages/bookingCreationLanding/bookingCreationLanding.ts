import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, Platform } from 'ionic-angular';
import { HomePage } from "../home/home";
import { CategoriesPage } from "../categories/categories";
import { CloseTablePage } from "../closeTable/closeTable";
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { DocumentReference } from '@firebase/firestore-types';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-bookingCreationLanding',
  templateUrl: 'bookingCreationLanding.html'
})
export class BookingCreationLandingPage {
  cart: Cart;
  isEditing = false;
  address: any;
  store: any;
  tableNumber: any;
  bookingRef: DocumentReference;

  constructor(public nav: NavController, public alertController: AlertController, public navParams: NavParams,
              public cartProvider: CartProvider, public platform: Platform) {
                platform.registerBackButtonAction(() =>{
                  let view = this.nav.getActive();
                  if(view.component.name == "AboutPage"){
                    if(this.nav.canGoBack()) {
                      if (this.cart.total > 0)
                      {
                        let alert = this.alertController.create({
                          title: 'Atención',
                          message: 'Si sale del restaurante los pedidos realizados se eliminarán.',
                          buttons: [
                            {
                              text: 'Cancelar',
                              handler: data => {
                              }
                            },
                            {
                              text: 'Salir',
                              handler: data => {
                                this.cartProvider.emptyCart();
                                this.nav.pop();
                              }
                            }
                          ]
                        });
                        return alert.present();
                      }
                      else{
                        this.nav.pop();
                      }
                    }
                    else{
                      platform.exitApp();
                    }
                  }
                });
    this.cart = this.cartProvider.get();
    this.isEditing = true;
    this.store = this.navParams.get('store');
    this.bookingRef = this.navParams.get('bookingRef').id;
  }

  ionViewWillEnter(){
    this.platform.registerBackButtonAction(() =>{
      let view = this.nav.getActive();
      if(view.component.name == "AboutPage"){
        if(this.nav.canGoBack()) {
          if (this.cart.total > 0)
          {
            let alert = this.alertController.create({
              title: 'Atención',
              message: 'Si sale del restaurante los pedidos realizados se eliminarán.',
              buttons: [
                {
                  text: 'Cancelar',
                  handler: data => {
                  }
                },
                {
                  text: 'Salir',
                  handler: data => {
                    this.cartProvider.emptyCart();
                    this.nav.pop();
                  }
                }
              ]
            });
            return alert.present();
          }
          else{
            this.nav.pop();
          }
        }
        else{
          this.platform.exitApp();
        }
      }
    });
  }
  homePage(){
          if (this.cart.total > 0)
          {
            let alert = this.alertController.create({
              title: 'Atención',
              message: 'Si sale del restaurante los pedidos realizados se eliminarán.',
              buttons: [
                {
                  text: 'Cancelar',
                  handler: data => {
                  }
                },
                {
                  text: 'Salir',
                  handler: data => {
                    this.cartProvider.emptyCart();
                    this.nav.push(HomePage);
                  }
                }
              ]
            });
            return alert.present();
          }
          else{
            this.nav.pop();
          }
    }
     ionViewDidLeave(){
      this.platform.registerBackButtonAction(() =>{
        if(this.nav.canGoBack()) {
          this.nav.pop();
        }
        else{
          this.platform.exitApp();
        }
      });
    }
  editOrder(store){
    this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true, isBooking: true, bookingRef: this.bookingRef});
  }

  closeTable(){
    let alert = this.alertController.create({
      title: 'Cierre de Mesa',
      subTitle: 'Seguro de cerrar tu mesa?',
      buttons: [
        {
          text: 'Cancelar',
          handler: data => {
          }
        },
        {
          text: 'Cerrar',
          handler: data => {
            this.cartProvider.emptyCart();
            this.nav.setRoot(CloseTablePage);
          }
        }
      ]
    });

    alert.present();
  }
}
