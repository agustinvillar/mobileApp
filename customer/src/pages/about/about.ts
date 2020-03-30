import { Component } from '@angular/core';
import { ViewChild } from '@angular/core';
import { Navbar } from 'ionic-angular';
import { NavController,NavParams, AlertController, Platform } from 'ionic-angular';
import { TableOpeningPage } from "../tableOpening/tableOpening";
import { CategoriesPage } from "../categories/categories";
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { MapPage } from '../map/map';
import moment from 'moment';
import { BookingCreationPage } from "../bookingCreation/bookingCreation";
<<<<<<< Updated upstream
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
=======
import { Geolocation } from '@ionic-native/geolocation';
import Swal from 'sweetalert2'
import { HomePage } from '../home/home';
import * as moment from 'moment';
import { Store } from '../../models/store';
import { PromotionmodalPage } from '../promotionmodal/promotionmodal';
import { GeneralProvider } from '../../providers/API/general/';
import { PhotosmodalPage } from '../photosmodal/photosmodal';
import { StoreProvider } from '../../providers/store/store';
import { SettingsProvider } from '../../providers/settings/settings';
import { Subscription } from 'rxjs';
>>>>>>> Stashed changes
declare var google: any;
import Swal from 'sweetalert2'
declare let swal: any;

@Component({
  selector: 'page-about',
  templateUrl: 'about.html'
})

export class AboutPage {
  @ViewChild(Navbar) navBar: Navbar;
  store: any;
  cart: Cart;
  isOpen : boolean = true;
  public map: any;

  constructor(public platform: Platform, public nav: NavController, public navParams: NavParams,public alertCtrl: AlertController, 
              private geolocation: Geolocation, public cartProvider: CartProvider) {
    this.store = this.navParams.get('store');
    this.cart = this.cartProvider.get();
    this.isOpen = this.storeIsOpen(this.store.open, this.store.closes);
    this.geolocation.getCurrentPosition().then((resp) => {
      let lat = resp.coords.latitude;
      let long = resp.coords.longitude;

      let distanceCalulated = this.distance(lat, long, this.store.lat, this.store.long);
      this.store.distanceFromUser = this.financial(distanceCalulated);

    });
  }

  ionViewDidLoad() {
    // init map
    this.initializeMap();
    this.navBar.backButtonClick = (e:UIEvent)=>{
      if (this.cart.total > 0)
      {
        console.log('el carrito es :', this.cart);
        let alert = this.alertCtrl.create({
          title: 'Atención',
          message: 'Si sale del restaurante los pedidos realizados se eliminaran.',
          buttons: [
            {
              text: 'Cancel',
              handler: data => {
                console.log('Cancel clicked');
              }
            },
            {
              text: 'Salir',
              handler: data => {
                this.cartProvider.emptyCart();
                this.nav.pop();
              }
            }
          ]
        });
        return alert.present();
      }
      this.nav.pop();
   }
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

  createBooking(store) {
    this.nav.push(BookingCreationPage, {store: store});
  }

  openTakeAway(store){
    this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true});
  }

  openTable(store) {
  this.nav.push(TableOpeningPage, {store: this.store, isTakeAway: false});
  }

  goToMap(store) {
    this.nav.push(MapPage, {store: store});
  }

  initializeMap() {
    let latitude = this.store.lat;
    let longitude = this.store.long;

    // create a new map by passing HTMLElement
    let mapEle: HTMLElement = document.getElementById('map_canvas');

    // create LatLng object
    let myLatLng = {lat: latitude, lng: longitude};
    var myOptions = {
      zoom: 15,
      center: myLatLng,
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
  };

   this.map = new google.maps.Map(mapEle, myOptions);

    google.maps.event.addListenerOnce(this.map, 'idle', () => {
      let marker = new google.maps.Marker({
        position: myLatLng,
        map: this.map,
        icon: "assets/icon/map-marker-2-48.ico"
      });
      mapEle.classList.add('show-map');
    });

  }

  doRefresh(refresher) {
    this.geolocation.getCurrentPosition().then((resp) => {
      let lat = resp.coords.latitude;
      let long = resp.coords.longitude;
      let distanceCalulated = this.distance(lat, long, this.store.lat, this.store.long);
      this.store.distanceFromUser = this.financial(distanceCalulated);

    });
    setTimeout(() => {
      refresher.complete();
    }, 500);
  }

  distance(lat1, lon1, lat2, lon2) {
     let p = 0.017453292519943295;    // Math.PI / 180
     let c = Math.cos;
     let a = 0.5 - c((lat2 - lat1) * p)/2 +
             c(lat1 * p) * c(lat2 * p) *
             (1 - c((lon2 - lon1) * p))/2;

     return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
   }

  financial(x){
     return Number.parseFloat(x).toFixed(2);
  }
  
  redirectInstagram(){

      window.open(this.store.instagram, '_system', 'location=no');

  }
  
  redirectWebPage(){

      window.open(this.store.webPageLink);

  }

  redirectFacebook(){
      if(this.platform.is('android')){
        window.open('fb://facewebmodal/f?href='+this.store.facebook, '_system', 'location=no');
      }else if(this.platform.is('iOS')){
        window.open('fb://page/'+this.store.facebookId, '_system', 'location=no');
      }else{
        window.open(this.store.facebook, '_system', 'location=no');
      }
    }

    redirectTwitter(){
         window.open(this.store.twitter, '_system', 'location=no');
      }
}
