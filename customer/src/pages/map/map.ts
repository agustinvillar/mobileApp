import { Component } from '@angular/core';
import { NavController, NavParams, Platform, MenuController, Events } from 'ionic-angular';
import { Geolocation } from '@ionic-native/geolocation';
declare var google: any;
import { SwalProvider } from '../../providers/swal/swal';
import { AboutPage } from '../about/about';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { GeneralProvider } from '../../providers/API/general/general';
import { LaunchNavigator, LaunchNavigatorOptions } from '@ionic-native/launch-navigator';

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
  fromBooking = false;
  reload:boolean; 

  constructor(
    public nav: NavController, public navParams: NavParams, private geolocation: Geolocation, 
    private platform: Platform, private swalProvider: SwalProvider, public commonCodeProvider: CommonCodeProvider,
    private generalProvider: GeneralProvider, public menuCtrl: MenuController, public events: Events, private launchNavigator: LaunchNavigator
  ) {
      this.platform.registerBackButtonAction(() =>{
        nav.pop();
      })
      this.stores = this.navParams.get('stores');
      this.store = this.navParams.get('bookingStore');
      if (this.stores != undefined){
        this.store = this.stores[0];
      }
      else{
        this.stores = [];
        this.stores.push(this.store);
        this.fromBooking = true;
      }
      this.menuCtrl.enable(false);
      this.stores = this.stores.filter(s => s.inProduction && s.inProduction == true);
    }
    
  ngOnInit() {
    this.geolocation.getCurrentPosition().then((resp) => {
      this.userLat = resp.coords.latitude;
      this.userLong = resp.coords.longitude;
      this.initializeMap();
    }).catch(() => this.events.publish('checkLocationEvent'));
  }

  initializeMap() {
    let latitude = this.userLat;
    let longitude = this.userLong;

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

    let centerControlDiv = document.createElement('div');
    this.createCustomFindMyLocation(centerControlDiv, this.map, myLatLng);
    this.map.controls[google.maps.ControlPosition.RIGHT_BOTTOM].push(centerControlDiv);

    for(let i=0; i< this.stores.length; i++){
      let marker = new google.maps.Marker({
        position: { lat: this.stores[i].lat, lng: this.stores[i].long },
        map: this.map,
        icon: {
          url: "assets/icon/menoo_map_marker.svg",
          anchor: new google.maps.Point(25,50),
          scaledSize: new google.maps.Size(50,50)
        },
        animation:google.maps.Animation.DROP,
      });

      marker.setMap(this.map);

      if (!this.fromBooking) {
        google.maps.event.addListener(marker, 'click', async() => {
          this.selectedStore = this.stores[i];
          this.generalProvider.getServerTime().then(time => {
            let openText = this.commonCodeProvider.storeIsOpen(this.selectedStore, time).text;
            this.swalProvider.showStoreInfo(this.selectedStore, openText).then((result) => {
              if (result.value) {
                this.nav.push(AboutPage, { store: this.selectedStore });
              }else if (result.dismiss){
                let options: LaunchNavigatorOptions = {
                  app: this.launchNavigator.APP.GOOGLE_MAPS,
                           start:[this.userLat,this.userLong]
                    };
                this.launchNavigator.navigate([this.selectedStore.lat, this.selectedStore.long], options)
                .then(success =>{
                  console.log(success);
                },error=>{
                  console.log(error);
                })
              }
            });
          });
          const time = this.generalProvider.getServerTime();
          let openText = this.commonCodeProvider.storeIsOpen(this.selectedStore, time).text;
          const swal = await this.swalProvider.showStoreInfo(this.selectedStore, openText);
          if (swal.value) this.nav.push(AboutPage, { store: this.selectedStore });            
        });
      }
    }
    
    let marker = new google.maps.Marker({
      position:  myLatLng,
      map: this.map,
      zIdex:-1,
      icon: "assets/icon/map_marker_icon.svg",
      animation:google.maps.Animation.DROP
    });
    marker.setMap(this.map);
  }

  createCustomFindMyLocation(controlDiv, map, myLatLng){
    var controlUI = document.createElement('img');
    controlUI.src = 'assets/icon/map_location_icon.svg';
    controlUI.style.marginRight = '5vw';
    controlDiv.appendChild(controlUI);

    // Setup the click event listeners: simply set the map to Chicago.
    controlUI.addEventListener('click', function() {
      map.setCenter(myLatLng);
    });
  }
}
