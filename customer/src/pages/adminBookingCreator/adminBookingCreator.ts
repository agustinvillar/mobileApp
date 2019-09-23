import { Component } from '@angular/core';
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

  constructor(public itemProvider: ItemProvider) {
    // get all items
    itemProvider.all(this.items).then(item => {
      this.items = item;
    });
  }

}
