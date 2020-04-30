import { Component } from '@angular/core';
import { NavController, NavParams, Platform, MenuController } from 'ionic-angular';
import { Geolocation } from '@ionic-native/geolocation';
declare var google: any;
import { SwalProvider } from '../../providers/swal/swal';
import { AboutPage } from '../about/about';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { GeneralProvider } from '../../providers/API/general/general';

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

  constructor(public nav: NavController, public navParams: NavParams, private geolocation: Geolocation, 
    private platform: Platform, private swalProvider: SwalProvider, public commonCodeProvider: CommonCodeProvider,
    private generalProvider: GeneralProvider, public menuCtrl: MenuController) {
    }
}
