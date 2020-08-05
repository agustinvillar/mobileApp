import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { ItemProvider } from "../../providers/item/item";
import { CartPage } from "../cart/cart";
import { ItemPage } from "../item/item";


@Component({
  selector: 'page-favorite',
  templateUrl: 'favorite.html'
})
export class FavoritePage {
  public items: any;

  constructor(public nav: NavController, public itemProvider: ItemProvider) {
    // get all items
    itemProvider.all(this.items).then(item => {
      this.items = item;
    });
  }

  viewItem(id) {
    this.nav.push(ItemPage, {id: id})
  }

  // remove item from cart
  remove(index) {
    this.items.splice(index, 1);
  }

  addCart(item) {
    this.nav.push(CartPage);
  }
}
