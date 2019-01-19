import { Component } from '@angular/core';
import { ViewChild } from '@angular/core';
import { Navbar } from 'ionic-angular';
import { NavController,NavParams, AlertController } from 'ionic-angular';
import { TableOpeningPage } from "../tableOpening/tableOpening";
import { CategoriesPage } from "../categories/categories";
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { MapPage } from '../map/map';
import moment from 'moment';
import { BookingCreationPage } from "../bookingCreation/bookingCreation";
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
declare var google: any;
import Swal from 'sweetalert2'
declare let swal: any;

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
  @ViewChild(Navbar) navBar: Navbar;
  // working days
  store: any;
  cart: Cart;
  isOpen : boolean = true;
  public map: any;

  constructor(public nav: NavController,public navParams: NavParams,public alertCtrl: AlertController,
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
    // console.log('inicializo mapa');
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

  // shows resto details
  createBooking(store) {
    this.nav.push(BookingCreationPage, {store: store});
  }

  openTakeAway(store){
    this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true});
  }

  // opens the table
  openTable(store) {
  this.nav.push(TableOpeningPage, {store: this.store, isTakeAway: false});
    // if (this.isOpen == false){
    //   Swal({
    //     title: 'Cerrado!',
    //     text: 'El restaurante se encuentra cerrado. Deseas realizar el pedido Take Away?',
    //     type: 'warning',
    //     showConfirmButton: true,
    //     confirmButtonColor: '#f14c13',
    //     confirmButtonText: 'OK'
    //   }).then((result) => {
    //     if (result.value) {
    //       this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true});
    //     }
    //   })
    // }
    // else{
    //   if (this.store.hasAvailability == false){
    //     Swal({
    //       title: 'Sin Disponibilidad',
    //       text: 'El restaurante se encuentra repleto. Se continuara con Take Away.',
    //       type: 'warning',
    //       showConfirmButton: true,
    //       confirmButtonColor: '#f14c13',
    //       confirmButtonText: 'OK'
    //     }).then((result) => {
    //       if (result.value) {
    //         this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true});
    //       }
    //     })
    //   }
    //   else{
    //     this.geolocation.getCurrentPosition().then((resp) => {
    //       let lat = resp.coords.latitude;
    //       let long = resp.coords.longitude;
    //
    //       let distanceCalulated = this.distance(lat, long, this.store.lat, this.store.long);
    //       this.store.distanceFromUser = this.financial(distanceCalulated);
    //
    //       if (this.store.distanceFromUser <= 500){ //0.03
    //
    //           Swal({
    //             title: 'Abrir Resto',
    //             text: "Te encuentras cerca del restaurante. Abrir mesa o Take Away?",
    //             type: 'question',
    //             showCancelButton: true,
    //             showConfirmButton: true,
    //             reverseButtons: true,
    //             cancelButtonColor: '#f14c13',
    //             confirmButtonColor: '#4abdac',
    //             cancelButtonText: 'Take Away',
    //             confirmButtonText: 'Abrir Mesa',
    //             allowOutsideClick: false,
    //           }).then((result) => {
    //             if (result.value) {
    //               this.nav.push(TableOpeningPage, {store: this.store, isTakeAway: false});
    //             }
    //             else{
    //               this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true});
    //             }
    //           })
    //       }
    //       else{
    //         Swal({
    //           title: 'Take Away',
    //           text: "Continuar con Take Away?",
    //           type: 'question',
    //           showConfirmButton: true,
    //           confirmButtonColor: '#f14c13',
    //           confirmButtonText: 'OK'
    //         }).then((result) => {
    //           if (result.value) {
    //             this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true});
    //           }
    //         })
    //       }
    //     });
    //   }
    // }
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


}
