import { Component } from '@angular/core';
import { NavController, NavParams, MenuController, Platform, AlertController, LoadingController, Loading } from 'ionic-angular';
import { TableProvider } from "../../providers/table/table";
import { ApiStoreProvider } from "../../providers/API/apiStoreProvider";
import { Item } from "../../models/item";
import { CartPage } from "../cart/cart";
import Swal from 'sweetalert2'
import { DocumentReference } from '@firebase/firestore-types';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Cart } from '../../models/cart';
import { CartProvider } from '../../providers/cart/cart';
import { StoreProvider } from "../../providers/store/store";
import { Subscription } from 'rxjs';
import { ItemProvider } from '../../providers/item/item';
import { ItemPage } from '../item/item';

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
  loader: Loading;
  store: any;
  isTakeAway: boolean = false;
  isBooking: boolean;
  bookingRef: DocumentReference;
  tableOpeningFamily: TableOpeningFamily;
  storeIdForDemo: any;
  cart: Cart;
  public alertPresented: any;

  storeSub: Subscription;
  itemsSubs: Array<Subscription> = [];
  menu: Array<{name: string, items: Array<Item>}> = [];

  constructor(public nav: NavController, public navParams: NavParams, public itemProvider: ItemProvider,
              public tableProvider: TableProvider, public apiStoreProvider: ApiStoreProvider, public menuCtrl: MenuController,
              public platform: Platform, public cartProvider: CartProvider, public alertController: AlertController,
              public storeProvider: StoreProvider, public loadingCtrl: LoadingController) {
                this.alertPresented = false;
    this.cart = this.cartProvider.get();    
    let storeId = this.navParams.get('store').id;
    this.storeSub = this.storeProvider.get(storeId).subscribe( st => {
      this.store = st;
      this.initItemsSubs();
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

  initItemsSubs() {
    this.loader = this.loadingCtrl.create({
      content: 'Cargando menú...',
    });

    this.menu = [];
    this.store.categoryStore.forEach(category => {
      this.loader.present();
      let sub = this.itemProvider.findByCategoryId(category.categoryId, this.store.id, 'name', 'asc').subscribe(
        items => {
          this.menu.push({
            name: category.name,
            items: items
          });
          this.loader.dismiss();
        }
      );
      this.itemsSubs.push(sub);
    })
  }

  viewItem(item) {
    this.nav.push(ItemPage, {
      item: item,
      store: this.store,
      isTakeAway: this.isTakeAway,
      isBooking: this.isBooking,
      bookingRef: this.bookingRef,
      tableOpeningFamily: this.tableOpeningFamily
    })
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
    let data = {isTakeAway: this.isTakeAway, store: this.store};
    if (this.isTakeAway) {
      if (this.isBooking) {
        data["isBooking"]= true;
        data["bookingRef"]= this.bookingRef;
        this.nav.push(CartPage, data);
      } else {
        this.nav.push(CartPage, data);
      }
    } else {
      this.nav.push(CartPage, data);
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

  ionViewWillLeave(){
    this.storeSub.unsubscribe();
    this.itemsSubs.forEach(sub => sub.unsubscribe());
  }
}
