import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { ItemProvider } from "../../providers/item/item";
import { MOBILE_PAGES } from '../../providers/constants';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-favorite',
  templateUrl: 'favorite.html'
})
export class FavoritePage {
  // items
  public items: any;

  constructor(public nav: NavController, public itemProvider: ItemProvider) {
    // get all items
    itemProvider.all(this.items).then(item => {
      this.items = item;
    });
  }

  // view item detail
  viewItem(id) {
    this.nav.push(MOBILE_PAGES.ITEM_PAGE, {id: id})
  }

  // remove item from cart
  remove(index) {
    this.items.splice(index, 1);
  }

  // add to cart
  addCart(item) {
    this.nav.push(MOBILE_PAGES.CART_PAGE);
  }
}
