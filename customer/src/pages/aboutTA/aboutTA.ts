import { Component } from '@angular/core';
import { NavController, NavParams, Events } from 'ionic-angular';
import { TableOpeningPage } from "../tableOpening/tableOpening";
import { MapPage } from '../map/map';
import { BookingCreationPage } from "../bookingCreation/bookingCreation";

import { CommonCodeProvider } from "../../providers/commonCode/commonCode";

declare var google: any;
import Swal from 'sweetalert2'
import { HomePage } from '../home/home';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { StoreProvider } from '../../providers/store/store';
import { Subscription } from 'rxjs';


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
  testingEnvironment: boolean;
  subscription:Subscription;

  constructor(public nav: NavController, public navParams: NavParams,
    public commonCodeProvider: CommonCodeProvider, private events: Events,
    public generalProvider: GeneralProvider, public settingsProvider: SettingsProvider, public storeProvider: StoreProvider) {
    this.store = this.navParams.get('store');
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();
    this.storeProvider.storesSubject.subscribe(res => {
      let restoExist = res.find(sto => {
        return sto.id == this.store.id;
      })
      if (restoExist && !restoExist.isEditing) {
        this.store = restoExist;
        this.storeChecks();
      }
    });
    this.storeChecks();

    // this.initializeMap();
  }

  storeChecks() {
    this.generalProvider.getServerTime().then(time => {
      this.checkIfItsEditing(this.store);
      let result = this.commonCodeProvider.storeIsOpen(this.store, time);
      this.isOpen = result.status != false;
      this.openText = result.text;
    });
  }

  ionViewDidLoad() {
    this.initializeMap();
  }
  ionViewWillLeave(){
    this.subscription.unsubscribe();
  }

  checkIfItsEditing(store) {
    if (store.isEditing || (this.testingEnvironment && !store.testingResto) || (!this.testingEnvironment && store.testingResto) || !store.inProduction || store.isBlocked) {
      Swal({
        type: 'error',
        title: 'El restaurante esta en mantenimiento lo sentimos',
        showConfirmButton: true,
        confirmButtonColor: '#4abdac',
        confirmButtonText: 'Ok',
      });
      this.nav.push(HomePage);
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
