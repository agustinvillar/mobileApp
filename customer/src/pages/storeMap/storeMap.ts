import { Component } from '@angular/core';
import { NavController,NavParams } from 'ionic-angular';
import { Geolocation, Geoposition } from '@ionic-native/geolocation';


declare var google;

//@IonicPage()
@Component({
  selector: 'page-storeMap',
  templateUrl: 'storeMap.html'
})
export class StoreMapPage {

  map: any;

  constructor(
    private navCtrl: NavController,
    private geolocation: Geolocation
  ) {}

  ionViewDidLoad(){
    this.getPosition();
  }

  getPosition():any{
    this.geolocation.getCurrentPosition()
    .then(response => {
      this.loadMap(response);
    })
    .catch(error =>{
      console.log(error);
    })
  }

  loadMap(position: Geoposition){
    let latitude = position.coords.latitude;
    let longitude = position.coords.longitude;
    console.log(latitude, longitude);
    
    // create a new map by passing HTMLElement
    let mapEle: HTMLElement = document.getElementById('map');

    console.log(document.getElementById('map'));
    // create LatLng object
    let myLatLng = {lat: latitude, lng: longitude};

    // create map
    this.map = new google.maps.Map(mapEle, {
      center: myLatLng,
      zoom: 12
    });

    google.maps.event.addListenerOnce(this.map, 'idle', () => {
      let marker = new google.maps.Marker({
        position: myLatLng,
        map: this.map,
        title: 'Hello World!'
      });
      mapEle.classList.add('show-map');
    });
  }
}