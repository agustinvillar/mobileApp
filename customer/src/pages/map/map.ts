import {Component} from '@angular/core';
import {NavController, Platform, NavParams} from 'ionic-angular';
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
declare var google: any;
/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-map',
  templateUrl: 'map.html'

  //'map_canvas'
})
export class MapPage {
  public map: any;
  store: any;

  constructor(public nav: NavController, public platform: Platform, public navParams: NavParams) {
    this.store = this.navParams.get('store');
  }

  ionViewDidLoad() {
    // init map
    this.initializeMap();
  }

  initializeMap() {
  console.log(this.store);
    let latitude = this.store.lat;
    let longitude = this.store.long;
    console.log(latitude, longitude);

    // create a new map by passing HTMLElement
    let mapEle: HTMLElement = document.getElementById('map_canvas');

    // create LatLng object
    let myLatLng = {lat: latitude, lng: longitude};

    // create map
    this.map = new google.maps.Map(mapEle, {
      center: myLatLng,
      myLocationButton: true,
      zoom: 16
    });

    google.maps.event.addListenerOnce(this.map, 'idle', () => {
      let marker = new google.maps.Marker({
        position: myLatLng,
        map: this.map,
        label: this.store.name,
        title: this.store.name
      });
      mapEle.classList.add('show-map');
    });
  }

}
