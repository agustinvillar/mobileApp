import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { CartPage } from "../cart/cart";
import { ItemProvider } from "../../providers/item/item";

@Component({
  selector: 'page-favorite',
  templateUrl: 'favorite.html'
})
export class FavoritePage {
  public items: any;

  constructor(public nav: NavController, public itemProvider: ItemProvider) {
    this.getAllItems();
  }

  //get all items from database
  getAllItems(){
    this.itemProvider.all(this.items).then(item => {
      this.items = item;
    });
  }

  // remove item from cart
  remove(index) {
    this.items.splice(index, 1);
  }

  // add to cart
  addCart(item) {
    this.nav.push(CartPage);
  }
}
