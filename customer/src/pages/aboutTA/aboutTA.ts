import { Component } from '@angular/core';
import { NavController,NavParams } from 'ionic-angular';
import { TableOpeningPage } from "../tableOpening/tableOpening";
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
  selector: 'page-aboutTA',
  templateUrl: 'aboutTA.html'
})
export class AboutTAPage {
  // working days
  store: any;
  isOpen : boolean = true;
  public map: any;

  constructor(public nav: NavController,public navParams: NavParams) {
    this.store = this.navParams.get('store');
    this.isOpen = this.storeIsOpen(this.store.open, this.store.closes);
    // this.initializeMap();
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
    this.nav.push(TableOpeningPage, {store: store});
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
}
