import { Component } from '@angular/core';
import { NavController,NavParams } from 'ionic-angular';
import moment from 'moment';
import { CategoriesPage } from "../categories/categories";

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
  isOpen : boolean = true;
  constructor(public nav: NavController,public navParams: NavParams) {
    this.store = this.navParams.get('store');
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

    let splittedCurrentTime = currentTimeString.split(':')[0];
    let splitedEndTime = close.split(':')[0];

    if (Number(splitedEndTime) < 6 ){
      if (Number(splittedCurrentTime)>6)
      {
        return (beginningTime.isBefore(currentTime) && currentTime.isBefore(endTime));
      }
      else
      {
        return currentTime.isBefore(endTime);
      }
    }
    else
    {
      return (beginningTime.isBefore(currentTime) && currentTime.isBefore(endTime));
    }
  }
}
