import {Component,ViewChild} from '@angular/core';
import {NavController, Platform, NavParams,LoadingController} from 'ionic-angular';
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
import { Store } from "../../models/store";
import { AboutPage } from "../about/about";
import { mobiscroll } from '@mobiscroll/angular';
declare var google: any;
import Swal from 'sweetalert2'
declare let swal: any;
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
  stores: any;
  userLat: any;
  userLong: any;
  selectedStore: any;

  constructor(public nav: NavController, public platform: Platform, public navParams: NavParams, private geolocation: Geolocation, public loadingCtrl: LoadingController) {
    this.stores = this.navParams.get('stores');
    this.store = this.stores[0];
    this.geolocation.getCurrentPosition().then((resp) => {
      this.userLat = resp.coords.latitude;
      this.userLong = resp.coords.longitude;
      this.initializeMap();
    });
  }

  ionViewDidLoad() {
    // init map
    //this.initializeMap();
  }

  initializeMap() {
  console.log(this.store);
    let latitude = this.userLat;
    let longitude = this.userLong;
    console.log(latitude, longitude);

    // create a new map by passing HTMLElement
    let mapEle: HTMLElement = document.getElementById('map_canvas');

    // create LatLng object
    let myLatLng = {lat: latitude, lng: longitude};

    // create map
    this.map = new google.maps.Map(mapEle, {
      center: myLatLng,
      myLocationButton: true,
      myLocation: true,
      zoom: 14,
      mapTypeControlOptions: {
        mapTypeIds: []
      }, // here´s the array of controls
      disableDefaultUI: true, // a way to quickly hide all controls
      mapTypeControl: true,
      scaleControl: true,
      zoomControl: false,
      zoomControlOptions: {
        style: google.maps.ZoomControlStyle.SMALL
      },
      mapTypeId: google.maps.MapTypeId.ROADMAP
    });

    for(let i=0; i< this.stores.length; i++){
      console.log("mapa de resto: ", this.stores[i].name);
      let restoPosition = {lat: this.stores[i].lat, lng: this.stores[i].long};

      let marker = new google.maps.Marker({
        position: restoPosition,
        map: this.map,
        icon: "assets/icon/map-marker-2-48.ico",
        animation:google.maps.Animation.DROP
      });

      marker.setMap(this.map);

      google.maps.event.addListener(marker, 'click', () => {
        this.selectedStore = this.stores[i];
        Swal({
        title:'<span style="color:#f14c13">'+this.selectedStore.name+'<span>',
        imageUrl: this.selectedStore.photo,
        imageWidth: 400,
        imageHeight: 130,
        html:
          '<p>'+this.selectedStore.address+', ' + this.selectedStore.city+'</p>'+
          '<p> Horario: '+ this.selectedStore.open +' A ' + this.selectedStore.closes + ' hrs </p>'+
          '<p> Especialidad: '+ this.selectedStore.speciality  + ' </p>'+
          '<p> Costo por Persona: $'+ this.selectedStore.costPerPerson  + ' </p>',
        showCloseButton: true,
        focusConfirm: false,
        confirmButtonText:
          'Ver Lugar',
        confirmButtonAriaLabel: 'Thumbs up, great!',
        confirmButtonColor: '#f14c13',
      }).then((result) => {
        if (result.value) {
          this.nav.push(AboutPage, {store: this.selectedStore});
        }
      })
        ;});
      // google.maps.event.addListenerOnce(this.map, 'idle', () => {
      //   let marker = new google.maps.Marker({
      //     position: restoPosition,
      //     map: this.map,
      //     label: this.stores[i].name,
      //     icon: "assets/icon/map-marker-2-48.ico",
      //     animation:google.maps.Animation.DROP
      //   });
      //   mapEle.classList.add('show-map');
      // });
    }
  }

  // seeStore(store:Store){
  //   this.nav.push(AboutPage, {store: store});
  // }

}
