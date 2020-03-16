import { Component } from '@angular/core';
import { NavController, NavParams, MenuController, Platform, AlertController } from 'ionic-angular';
import { CategoryPage } from "../category/category";
import { TableProvider } from "../../providers/table/table";
import { ApiStoreProvider } from "../../providers/API/apiStoreProvider";
import { CategoryStore } from "../../models/categoryStore";
import { CartPage } from "../cart/cart";
import Swal from 'sweetalert2'
import { DocumentReference } from '@firebase/firestore-types';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Cart } from '../../models/cart';
import { CartProvider } from '../../providers/cart/cart';
import { StoreProvider } from "../../providers/store/store";

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-categories',
  templateUrl: 'categories.html'
})
export class CategoriesPage {
  store: any;
  categories: Array<CategoryStore> = [];
  isTakeAway: boolean = false;
  isBooking: boolean;
  bookingRef: DocumentReference;
  tableOpeningFamily: TableOpeningFamily;
  storeIdForDemo: any;
  cart: Cart;
  public alertPresented: any;

  constructor(public nav: NavController, public navParams: NavParams,
              public tableProvider: TableProvider, public apiStoreProvider: ApiStoreProvider, public menuCtrl: MenuController,
              public platform: Platform, public cartProvider: CartProvider, public alertController: AlertController,
              public storeProvider: StoreProvider) {
                this.alertPresented = false;
    this.cart = this.cartProvider.get();    
    let storeId = this.navParams.get('store').id;
    let subs= this.storeProvider.get(storeId).subscribe( st => {
      this.store = st;
      this.categories = this.store.categoryStore.filter(function(category){
        return category.itemActiveCount > 0;
      });    
      // check si no hay categorias con platos activos
      this.checkAvailableCategories();
    });
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.isBooking = this.navParams.get('isBooking') ? this.navParams.get('isBooking') : false;    
    this.tableOpeningFamily = this.navParams.get('tableOpeningFamily');
    this.bookingRef = this.navParams.get('bookingRef');
    this.storeIdForDemo = 1;
    menuCtrl.enable(false);
    this.apiStoreProvider.getItemListFromStore(this.storeIdForDemo);
    this.platform.registerBackButtonAction(() =>{
      let view = this.nav.getActive();
      if(view.component.name == "CategoriesPage"){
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

  // view a category
  viewCategory(category) {
    this.nav.push(CategoryPage, {
      store: this.store,
      category: category,
      categoryPicture: category.thumbnail,
      isTakeAway: this.isTakeAway,
      isBooking: this.isBooking,
      bookingRef: this.bookingRef,
      tableOpeningFamily: this.tableOpeningFamily
    });
  }
  ionViewWillEnter(){
   this.platform.registerBackButtonAction(() =>{
      let view = this.nav.getActive();
      if(view.component.name == "CategoriesPage"){
          if (this.cart.total > 0)
          {
            if(this.alertPresented == false){
              this.alertPresented = true;
              let alert = this.alertController.create({
                title: 'Atención',
                message: 'Si sale de las categorias los pedidos realizados se eliminarán.',
                buttons: [
                  {
                    text: 'Cancelar',
                    handler: data => {
                      this.alertPresented = false;
                      this.platform.registerBackButtonAction(() =>{
                        this.cartProvider.emptyCart();
                        this.nav.pop();
                      })
                    }
                  },
                  {
                    text: 'Salir',
                    handler: data => {
                      this.cartProvider.emptyCart();
                      this.nav.pop();
                      this.alertPresented = false;
                    }
                  }
                ]
              });
              return alert.present().then(() =>{
                this.platform.registerBackButtonAction(() =>{
                  alert.dismiss();
                  alert.onDidDismiss(() =>{
                    this.platform.registerBackButtonAction(() =>{
                      this.cartProvider.emptyCart();
                      this.nav.pop();
                    });
                  });
                });
              });
            }
          }
          else{
            this.nav.pop();
          }
      }
    });
  }
  ionViewDidEnter(){
    this.platform.registerBackButtonAction(() =>{
      let view = this.nav.getActive();
      if(view.component.name == "CategoriesPage"){
          if (this.cart.total > 0)
          {
            if(this.alertPresented == false){
              this.alertPresented = true;
              let alert = this.alertController.create({
                title: 'Atención',
                message: 'Si sale de las categorias los pedidos realizados se eliminarán.',
                buttons: [
                  {
                    text: 'Cancelar',
                    handler: data => {
                      this.alertPresented = false;
                      this.platform.registerBackButtonAction(() =>{
                        this.cartProvider.emptyCart();
                        this.nav.pop();
                      })
                    }
                  },
                  {
                    text: 'Salir',
                    handler: data => {
                      this.cartProvider.emptyCart();
                      this.nav.pop();
                      this.alertPresented = false;
                    }
                  }
                ]
              });
              return alert.present().then(() =>{
                this.platform.registerBackButtonAction(() =>{
                  alert.dismiss();
                  alert.onDidDismiss(() =>{
                    this.platform.registerBackButtonAction(() =>{
                      this.cartProvider.emptyCart();
                      this.nav.pop();
                    });
                  });
                });
              });
            }
          }
          else{
            this.nav.pop();
          }
      }
    });
  }
  // ionViewDidLeave(){
  //   this.platform.registerBackButtonAction(() =>{
  //     if(this.nav.canGoBack()) {
  //       this.nav.pop();
  //     }
  //     else{
  //       this.platform.exitApp();
  //     }
  //   });
  // }
  goToCart(){
    if (this.isTakeAway) {
      if (this.isBooking) {
        this.nav.push(CartPage,{isTakeAway: this.isTakeAway, isBooking: true, store:this.store, bookingRef: this.bookingRef});
      } else {
        this.nav.push(CartPage,{isTakeAway: this.isTakeAway, store: this.store});
      }
    } else {
      this.nav.push(CartPage,{isTakeAway: this.isTakeAway, store: this.store});
    }
  }

  mozo(){
     this.tableProvider.askForWaiter(this.tableOpeningFamily);
      Swal({
      title: 'Solicitud Mozo',
      type: 'info',
      html:"Enviarémos un mozo a su mesa!",
      showCloseButton: true,
      focusConfirm: false,
      confirmButtonText:'OK',
      confirmButtonColor: '#f14c13',
    });
  }

  checkAvailableCategories() {
    if (this.categories.length === 0) {
      Swal({
        type: 'warning',
        title: '¡Aviso!',
        html: 'El restaurante está momentáneamente no disponible.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'Ok' + '</button>',
        showConfirmButton: false
      });
      let btn = document.getElementById("btnGiveOptionsOk");
      btn.addEventListener("click", (e:Event) => {
        Swal.close();
        this.nav.pop();
      });
    }
  }
}
