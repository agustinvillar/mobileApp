import { Component } from '@angular/core';
import { NavController, NavParams,AlertController } from 'ionic-angular';
import { CategoryPage } from "../category/category";
import { CategoryProvider } from "../../providers/category/category";
import { TableProvider } from "../../providers/table/table";
import { CategoryStoreProvider } from "../../providers/categoryStore/categoryStore";
import { CategoryStore } from "../../models/categoryStore";
import { CartPage } from "../cart/cart";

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

  constructor(public nav: NavController, public navParams: NavParams, public categoryStoreProvider: CategoryStoreProvider,
    public alertController: AlertController, public tableProdiver: TableProvider) {
    this.store = this.navParams.get('store');
    this.isTakeAway = this.navParams.get('isTakeAway');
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
      this.nav.push(CartPage,{isTakeAway: this.isTakeAway, store: this.store});
    }
    else{
      this.nav.push(CartPage,{isTakeAway: this.isTakeAway, store: this.store});
    }

  }

  mozo(){
    let prompt = this.alertController.create({
      title: 'Solicitud Mozo',
      message: "Enviarémos un mozo a su mesa!",
      buttons: [
        {
          text: 'OK',
          handler: data => {
            console.log('OK clicked');
          }
        }
      ]
    });

    prompt.present();
  }
}
