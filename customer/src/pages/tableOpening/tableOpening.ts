import { Component } from '@angular/core';
import { NavController,NavParams } from 'ionic-angular';

import { CategoriesPage } from "../categories/categories";
import moment from 'moment';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-tableOpening',
  templateUrl: 'tableOpening.html'
})
export class TableOpeningPage {
  // working days
  myDate: any;
  store: any;
  isOpen : boolean = true;

  constructor(public nav: NavController,public navParams: NavParams) {
    this.store = this.navParams.get('store');
    let now = moment();
    let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
    this.myDate = currentTime;
    this.isOpen = this.storeIsOpen(this.store.open, this.store.closes);
  }

  // shows resto details
  openTable(store) {
    this.nav.setRoot(CategoriesPage, {store: store});

  }

  storeIsOpen(open, close) {
    let now = moment();
    let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
    let beginningTime = moment(open,"HH:mm");
    let endTime = moment(close,"HH:mm");
    let currentTime = moment(currentTimeString,"HH:mm");

    return (beginningTime.isBefore(currentTime) && currentTime.isBefore(endTime));
  }
}
