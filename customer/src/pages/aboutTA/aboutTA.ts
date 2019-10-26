import { Component } from '@angular/core';
import { NavController, NavParams, Events } from 'ionic-angular';
import { TableOpeningPage } from "../tableOpening/tableOpening";
import { MapPage } from '../map/map';
import moment from 'moment';
import { BookingCreationPage } from "../bookingCreation/bookingCreation";

import { CommonCodeProvider } from "../../providers/commonCode/commonCode";
import { Geolocation, Geoposition } from '@ionic-native/geolocation';

declare var google: any;
import Swal from 'sweetalert2'
import { HomePage } from '../home/home';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
declare let swal: any;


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
  isOpen: boolean = true;
  openText: string;
  public map: any;
  testingEnvironment:boolean;

  constructor(public nav: NavController, public navParams: NavParams,
    public commonCodeProvider: CommonCodeProvider, private events: Events,
    public generalProvider: GeneralProvider, public settingsProvider:SettingsProvider) {
    this.store = this.navParams.get('store');
    this.events.subscribe("restoUpdate", (res) => {
      if (res.id == this.store) {
        this.store = res;
        this.storeChecks();
      }
    });
    this.storeChecks();
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();
    // this.initializeMap();
  }

  ionViewWillLeave() {
    this.events.unsubscribe("restoUpdate");
  }

  storeChecks() {
    this.generalProvider.getServerTime().then(time => {
      this.checkIfItsEditing(this.store);
      this.isOpen = this.storeIsOpen(this.store.open, this.store.closes, time);
      if (this.store.secondShift) {
        this.isOpen = this.isOpen || this.storeIsOpen(this.store.secondOpen, this.store.secondCloses, time);
      }
    });
  }

  ionViewDidLoad() {
    this.initializeMap();
  }

  storeIsOpen(open, close, time) {
    if (this.store.open24Hours) {
      this.isOpen = true;
      this.openText = "24 horas";
    } else {
      if (this.store.secondShift) {
        this.openText = this.store.open + "h a " + this.store.closes + "h y de " + this.store.secondOpen + "h a " + this.store.secondCloses + "h";
      } else {
        this.openText = this.store.open + "h a " + this.store.closes + "h";
      }
    }
    return this.commonCodeProvider.storeIsOpen(open, close, this.store, time);
  }
  checkIfItsEditing(store) {
    if (store.isEditing || (this.testingEnvironment && !store.testingResto) || (!this.testingEnvironment && store.testingResto)  || !store.inProduction || store.isBlocked) {
      Swal({
        type: 'error',
        title: 'El restaurante esta en mantenimiento lo sentimos',
        showConfirmButton: true,
        confirmButtonColor: '#4abdac',
        confirmButtonText: 'Ok',
      });
      this.nav.setRoot(HomePage);
    }
  }

  // shows resto details
  createBooking(store) {
    this.nav.push(BookingCreationPage, { store: store });
  }

  // opens the table
  openTable(store) {
    this.nav.push(TableOpeningPage, { store: store });
  }

  goToMap(store) {
    this.nav.push(MapPage, { store: store });
  }

  initializeMap() {
    let latitude = this.store.lat;
    let longitude = this.store.long;

    // create a new map by passing HTMLElement
    let mapEle: HTMLElement = document.getElementById('map_canvas');

    // create LatLng object
    let myLatLng = { lat: latitude, lng: longitude };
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
