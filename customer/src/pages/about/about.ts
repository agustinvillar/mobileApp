import { Component } from '@angular/core';
import { NavController,NavParams, AlertController } from 'ionic-angular';
import { TableOpeningPage } from "../tableOpening/tableOpening";
import { CategoriesPage } from "../categories/categories";
import { MapPage } from '../map/map';
import moment from 'moment';
import { BookingCreationPage } from "../bookingCreation/bookingCreation";
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
declare var google: any;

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
  isOpen : boolean = true;
  public map: any;

  constructor(public nav: NavController,public navParams: NavParams,public alertCtrl: AlertController, private geolocation: Geolocation) {
    this.store = this.navParams.get('store');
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
    if (this.isOpen == false){
      let alert1 = this.alertCtrl.create({
        title: 'Resto Cerrado',
        subTitle: 'El restaurante se encuentra cerrado. Deseas realizar el pedido igualmente?',
        buttons: [
          {
            text: 'Cancelar',
            handler: data => {
              console.log('Cancel clicked');
            }
          },
          {
            text: 'Take Away',
            handler: data => {
              this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true});
            }
          }
        ]
      });
      alert1.present();
    }
    else{
      if (this.store.hasAvailability == false){
        let alert2 = this.alertCtrl.create({
          title: 'Atención',
          subTitle: 'El restaurante se encuentra repleto. Se continuara con Take Away',
          buttons: [
            {
              text: 'Cancelar',
              handler: data => {
                console.log('Cancel clicked');
              }
            },
            {
              text: 'Take Away',
              handler: data => {
                this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true});
              }
            }
          ]
        });
        alert2.present();
      }
      else{
        this.geolocation.getCurrentPosition().then((resp) => {
          let lat = resp.coords.latitude;
          let long = resp.coords.longitude;

          let distanceCalulated = this.distance(lat, long, this.store.lat, this.store.long);
          this.store.distanceFromUser = this.financial(distanceCalulated);

          if (this.store.distanceFromUser <= 5){ //0.03
            let alert3 = this.alertCtrl.create({
              title: 'Abrir Resto',
              subTitle: 'Te encuentras cerca del restaurante. Abrir mesa o Take Away?',
              buttons: [
                {
                  text: 'Take Away',
                  handler: data => {
                    this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true});
                  }
                },
                {
                  text: 'Abrir Mesa',
                  handler: data => {
                    this.nav.push(TableOpeningPage, {store: this.store, isTakeAway: false});
                  }
                }
              ]
            });
            alert3.present();
          }
          else{
              this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true});
          }
        });
      }
    }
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

  // var head = document.getElementsByTagName('head')[0];
  //
  // // Save the original method
  // var insertBefore = head.insertBefore;
  //
  // // Replace it!
  // head.insertBefore = function (newElement, referenceElement) {
  //
  //     if (newElement.href && newElement.href.indexOf('//fonts.googleapis.com/css?family=Roboto') > -1) {
  //
  //         console.info('Prevented Roboto from loading!');
  //         return;
  //     }
  //
  //     insertBefore.call(head, newElement, referenceElement);
  // };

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
