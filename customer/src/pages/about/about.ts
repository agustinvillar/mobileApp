import { Component } from '@angular/core';
import { NavController,NavParams } from 'ionic-angular';
import { TableOpeningPage } from "../tableOpening/tableOpening";
import { MapPage } from '../map/map';

import { StoreMapPage } from "../storeMap/storeMap";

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

  constructor(public nav: NavController,public navParams: NavParams) {
    this.store = this.navParams.get('store');
    }

  // shows resto details
  viewRestaurantMap() {
    this.nav.push(StoreMapPage);
  }

  // opens the table
  openTable(store) {
    this.nav.push(TableOpeningPage, {store: store});
  }

  goToMap(store) {
    this.nav.push(MapPage, {store: store});
  }
}
