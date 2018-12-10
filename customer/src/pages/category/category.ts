import { Component } from '@angular/core';
import { NavController, NavParams, AlertController } from 'ionic-angular';
import { ItemPage } from "../item/item";
import { CartPage } from "../cart/cart";
import { Item } from "../../models/item";
import { CategoryStore } from "../../models/categoryStore";
import { Store } from "../../models/store";
import { ItemProvider } from "../../providers/item/item";

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-category',
  templateUrl: 'category.html'
})
export class CategoryPage {
  items: Array<Item>;
  category: CategoryStore;
  store: Store;
  categoryPicture: any;
    isTakeAway: boolean = false;

  constructor(public nav: NavController, public navParams: NavParams, public itemProvider: ItemProvider, public alertController: AlertController) {
    this.category = navParams.get('category');
    console.log("la category es ", this.category);
    this.store = navParams.get('store');
    this.isTakeAway = this.navParams.get('isTakeAway');
    console.log('is take away ', this.isTakeAway);
    this.categoryPicture = navParams.get('categoryPicture');
    itemProvider.findByCategoryId(this.category.categoryId, this.store.id, 'name', 'asc').subscribe(items => this.items = items);
  }

  // view item detail
  viewItem(item) {
    this.nav.push(ItemPage, {
      item: item,
      store: this.store,
      categoryPicture: this.categoryPicture,
      isTakeAway: this.isTakeAway
    })
  }

  goToCart(){
    if (this.isTakeAway){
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
