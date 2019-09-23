import { Component } from '@angular/core';
import { NavController, NavParams, LoadingController } from 'ionic-angular';
import { CategoryPage } from "../category/category";
import { TableProvider } from "../../providers/table/table";
import { ApiStoreProvider } from "../../providers/API/apiStoreProvider";
import { CategoryStore } from "../../models/categoryStore";
import { CartPage } from "../cart/cart";
import Swal from 'sweetalert2'
import { DocumentReference } from '@firebase/firestore-types';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';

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
  categories: any= [];
  isTakeAway: boolean = false;
  isBooking: boolean;
  bookingRef: DocumentReference;
  tableOpeningFamily: TableOpeningFamily;
  storeIdForDemo: any;

  constructor(public nav: NavController, public navParams: NavParams,
              public tableProvider: TableProvider, public apiStoreProvider: ApiStoreProvider
              , public loadingCtrl: LoadingController) {
    this.store = this.navParams.get('store');
    let loading = this.loadingCtrl.create({
      content: 'Cargando categorias...'
    });
    loading.present();
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.isBooking = this.navParams.get('isBooking') ? this.navParams.get('isBooking') : false;
    this.tableOpeningFamily = this.navParams.get('tableOpeningFamily');
    this.bookingRef = this.navParams.get('bookingRef');
    this.storeIdForDemo = 1;
    this.apiStoreProvider.getItemListFromStore(this.storeIdForDemo).then(items =>{
      this.categories =items.categories;
      loading.dismiss();
    },err =>{
      console.log("error...", err);
      loading.dismiss();
    });

  }

  // view a category
  viewCategory(category) {
    this.nav.push(CategoryPage, {
      store: this.store,
      category: category,
      items:category.products,
      categoryPicture: category.thumbnail,
      isTakeAway: this.isTakeAway,
      isBooking: this.isBooking,
      bookingRef: this.bookingRef,
      tableOpeningFamily: this.tableOpeningFamily
    });
  }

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
}
