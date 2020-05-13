import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { User } from '../../models/user';
import { Geolocation } from '@ionic-native/geolocation';
import { Store } from '../../models/store';
declare let cordova: any;
declare let HWMapJsSDK: any;

/**
 * Generated class for the MaphmsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@IonicPage()
@Component({
  selector: 'page-maphms',
  templateUrl: 'maphms.html',
})
export class MaphmsPage {

  // user: User;
  stores: Array<Store>;
  userLat: any;
  userLong: any;

  constructor(public navCtrl: NavController, public navParams: NavParams, public geolocation: Geolocation) {
    // this.user = navParams.get('user');
    this.stores = navParams.get('stores');
  }

  ngOnInit() {
    this.geolocation.getCurrentPosition().then((resp) => {
      this.userLat = resp.coords.latitude;
      this.userLong = resp.coords.longitude;
      this.initializeMap();
    });
  }

  initializeMap() {
    var map;
    var mapOptions = {
      zoom: 14,
      center: {lat: this.userLat, lng: this.userLong},
      language: 'ENG',
      scaleControl: false,
      zoomSlider: false,
      zoomControl: false,
      rotateControl: false,
      copyrightControl: false,
    };
    map = new HWMapJsSDK.HWMap(document.getElementById('map'), mapOptions);
   
      var mMarker = new HWMapJsSDK.HWMarker({
      map: map,
      position: { lat: -34.9059303, lng: -56.1988712},
      label: 'A'
    })
    // for (let i = 0; i < this.stores.length; i++) {
    //   console.log('lat', this.stores[i].lat, 'long', this.stores[i].long);
    //   let mMarker = new HWMapJsSDK.HWMarker({
    //     map: map,
    //     position: { lat: this.stores[i].lat, lng: this.stores[i].long },
    //     label: 'R'
    //   });
    // }
  }
}
