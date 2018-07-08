import { Component } from '@angular/core';
import { NavController,NavParams } from 'ionic-angular';
import { TableOpeningPage } from "../tableOpening/tableOpening";
import { MapPage } from '../map/map';
import moment from 'moment';
import { BookingCreationPage } from "../bookingCreation/bookingCreation";

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-about',
  templateUrl: 'about.html'
})
export class AboutPage {
  // working days
  store: any;
  map: any;
  isOpen : boolean = true;

  constructor(public nav: NavController,public navParams: NavParams) {
    this.store = this.navParams.get('store');
    this.isOpen = this.storeIsOpen(this.store.open, this.store.closes);
  }

    storeIsOpen(open, close) {
      if (this.store.open == null || this.store.closes == null ){
        return false;
      }
      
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
          return (beginningTime.isBefore(currentTime));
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

  // shows resto details
  createBooking(store) {
    this.nav.push(BookingCreationPage, {store: store});
  }

  // opens the table
  openTable(store) {
    this.nav.push(TableOpeningPage, {store: store});
  }

  goToMap(store) {
    this.nav.push(MapPage, {store: store});
  }
}
