import { Component } from '@angular/core';
import { NavController,NavParams } from 'ionic-angular';
import { CategoryPage } from "../category/category";
import { AboutPage } from "../about/about";
import { CategoriesPage } from "../categories/categories";
import { StoreProvider } from "../../providers/store/store";
import { CategoryProvider } from "../../providers/category/category";
import { BookingOpeningPage } from "../bookingOpening/bookingOpening";


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-selectBooking',
  templateUrl: 'selectBooking.html'
})
export class SelectBookingPage {
  // working days

  // list of restaurant
  stores: any;

  constructor(public nav: NavController, public storeProvider: StoreProvider,public categoryProvider: CategoryProvider) {
    storeProvider.all().subscribe(snapshot => {
      this.stores = snapshot;

      // convert children categories to array
      this.stores.forEach((value, key) => {
        // TODO limit by 6 cats
        categoryProvider.all(value.id).subscribe(cats => this.stores[key].cats = cats);
      });
    });
  }

  // view list categories of store
  confirmBookingOpening(store) {
    this.nav.push(BookingOpeningPage, {store: store});
  }


}
