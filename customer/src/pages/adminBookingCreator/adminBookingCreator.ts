import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { ItemPage } from "../item/item";
import { CartPage } from "../cart/cart";
import { ItemProvider } from "../../providers/item/item";

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-adminBookingCreator',
  templateUrl: 'adminBookingCreator.html'
})
export class AdminBookingCreatorPage {
  // items
  public items: any;

  constructor(public nav: NavController, public itemProvider: ItemProvider) {
    // get all items
    this.items = itemProvider.all();
  }

}
