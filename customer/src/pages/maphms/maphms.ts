import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { User } from '../../models/user';
import { Geolocation } from '@ionic-native/geolocation';
import { Store } from '../../models/store';
declare let HWMapJsSDK: any;

/**
 * Generated class for the MaphmsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-maphms',
  templateUrl: 'maphms.html',
})
export class MaphmsPage {

  // user: User;
  stores: Array<Store>;
  userLat: any;
  userLong: any;
  map: any;
  marker: any;

  constructor(public navCtrl: NavController, public navParams: NavParams, public geolocation: Geolocation) {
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
    var mapOptions: any = {};
    mapOptions.center = { lat: this.userLat, lng: this.userLong };
    mapOptions.zoom = 16;
    mapOptions.language = 'ENG';
    this.map = new HWMapJsSDK.HWMap(document.getElementById('map'), mapOptions);
    this.addStoreMarkers();
  }

  addStoreMarkers() {
    for (let i = 0; i < this.stores.length; i++) {
      this.marker = new HWMapJsSDK.HWMarker({
        map: this.map,
        position: { lat: this.stores[i].lat, lng: this.stores[i].long },
        label: 'R',
        icon: {
          opacity: 0.5
        }
      });
    }
  }

  showInformationWindow() {
    const marker = this.marker;
    let infoWindow = new HWMapJsSDK.HWInfoWindow({
      map: this.map,
      position: 10,
      content: 'This is a InfoWindow.',
      offset: [0, -40],
    });
    infoWindow.open(marker);
    marker.addListener('click', () => {
      infoWindow.open(marker);
    });
  }
}
