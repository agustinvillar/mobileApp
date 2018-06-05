import { Component } from '@angular/core';
import { NavController,NavParams } from 'ionic-angular';

import { CategoriesPage } from "../categories/categories";

declare var google;
/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-bookingOpening',
  templateUrl: 'bookingOpening.html'
})
export class BookingOpeningPage {
  // working days
  myDate: String = new Date().toISOString();
  store: any;
  constructor(public nav: NavController,public navParams: NavParams) {
    this.store = this.navParams.get('store');
    }

  // shows resto details
  openBooking(store) {
    this.nav.push(CategoriesPage, {store: store});
  
  }
}
