import { Component } from '@angular/core';
import { NavController, NavParams,AlertController } from 'ionic-angular';
import { CategoryPage } from "../category/category";
import { CategoryProvider } from "../../providers/category/category";
import { TableProvider } from "../../providers/table/table";
import { CategoryStoreProvider } from "../../providers/categoryStore/categoryStore";
import { CategoryStore } from "../../models/categoryStore";
import { CartPage } from "../cart/cart";
import Swal from 'sweetalert2'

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

  constructor(public nav: NavController, public navParams: NavParams, public categoryStoreProvider: CategoryStoreProvider,
    public alertController: AlertController, public tableProdiver: TableProvider) {
    this.store = this.navParams.get('store');
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.isBooking = this.navParams.get('isBooking') ? this.navParams.get('isBooking') : false;
    console.log(this.isBooking);
    console.log('el store es', this.store);
    this.categories = this.store.categoryStore;
    //categoryStoreProvider.all(this.store.id).subscribe(cats => this.categories = cats);
  }

  // view a category
  viewCategory(category) {
    this.nav.push(CategoryPage, {
      store: this.store,
      category: category,
      categoryPicture: category.thumbnail,
      isTakeAway: this.isTakeAway
    });
  }

  goToCart(){
    if (this.isTakeAway){
      console.log('el store es', this.store);
      if (this.isBooking) {
        this.nav.push(CartPage,{isTakeAway: true, isBooking:true; store:this.store});
      } else {
        this.nav.push(CartPage,{isTakeAway: this.isTakeAway, store: this.store});
      }
    } else {
      this.nav.push(CartPage,{isTakeAway: this.isTakeAway, store: this.store});
    }
  }

  mozo(){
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
