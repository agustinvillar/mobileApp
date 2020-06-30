import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, MenuController } from 'ionic-angular';
import { User } from '../../models/user';
import { Geolocation } from '@ionic-native/geolocation';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { SwalProvider } from '../../providers/swal/swal';
import { AboutPage } from '../about/about';
declare let HWMapJsSDK: any;

/**
 * Generated class for the MaphmsPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-maphms',
  templateUrl: 'maphms.html',
})
export class MaphmsPage {

  // user: User;
  stores: Array<Store>;
  userLat: any;
  selectedStore: any;
  userLong: any;
  map: any;
  marker: any;

  constructor(public navParams: NavParams, public geolocation: Geolocation, 
    private generalProvider: GeneralProvider, private commonCodeProvider: CommonCodeProvider, private swalProvider: SwalProvider,
    private nav: NavController, private menuCtrl: MenuController) {
    this.stores = navParams.get('stores');
    this.menuCtrl.enable(false);
  }

  ngOnInit() {
    this.geolocation.getCurrentPosition().then((resp) => {
      this.userLat = resp.coords.latitude;
      this.userLong = resp.coords.longitude;
      this.initializeMap();
    });
  }

  initializeMap() {
    var mapOptions: any = {};
    mapOptions.center = { lat: this.userLat, lng: this.userLong };
    mapOptions.zoom = 16;
    mapOptions.language = 'ENG';
    this.map = new HWMapJsSDK.HWMap(document.getElementById('map'), mapOptions);
    this.addStoreMarkers();
  }

  addStoreMarkers() {
    for (let i = 0; i < this.stores.length; i++) {
      this.marker = new HWMapJsSDK.HWMarker({
        map: this.map,
        position: { lat: this.stores[i].lat, lng: this.stores[i].long },
        icon: 'assets/icon/menoo_map_marker.png'
      });
      this.marker.addListener('click', ()=>{
        this.selectedStore = this.stores[i];
  
        this.generalProvider.getServerTime().then(time => {
          let openText = this.commonCodeProvider.storeIsOpen(this.selectedStore, time).text;
          this.swalProvider.showStoreInfo(this.selectedStore, openText).then((result) => {
            if (result.value) {
              this.nav.push(AboutPage, { store: this.selectedStore });
            }
          });
        });
      })
    }
  }
}
