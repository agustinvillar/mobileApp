import { Component } from '@angular/core';
import { NavController,NavParams } from 'ionic-angular';
import { Geolocation, Geoposition } from '@ionic-native/geolocation';

import { StoreMapPage } from "../storeMap/storeMap";

declare var google;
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

  constructor(public nav: NavController,public navParams: NavParams, private navCtrl: NavController,
    private geolocation: Geolocation) {
    this.store = this.navParams.get('store');
    }

  // shows resto details
  viewRestaurantMap() {
    this.nav.push(StoreMapPage);
  }
}
