import { Component } from '@angular/core';
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
import { LogProvider } from '../../providers/log/log';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { User } from '../../models/user';
import { ErrorLog } from '../../models/ErrorLog';
import { Subscription } from 'rxjs';


declare let HWMapJsSDK: any;

//@IonicPage()
@Component({
  selector: 'page-storeMap',
  templateUrl: 'storeMap.html'
})
export class StoreMapPage {

  map: any;
  user: User;
  subscription:Subscription;

  constructor(
    private geolocation: Geolocation,public logProvider:LogProvider, public userProvider:UserProvider, public generalProvider: GeneralProvider
  ) {
    this.subscription = userProvider.getCurrent().subscribe(user =>{
      this.user = user;
    })
  }

  ionViewDidLoad(){
    this.getPosition();
  }

  ionViewWillLeave(){
    if(this.subscription) this.subscription.unsubscribe();
  }

  getPosition():any{
    this.geolocation.getCurrentPosition()
    .then(response => {
      this.loadMap(response);
    })
      .catch(e => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "StoreMapPage",
          function: "getPosition L32",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      })
  }

  loadMap(position: Geoposition){
    // create a new map by passing HTMLElement
    let mapEle: HTMLElement = document.getElementById('map');
    var mapOptions: any = {};
    mapOptions.center = { lat: position.coords.latitude, lng: position.coords.longitude };
    mapOptions.zoom = 12;
    mapOptions.language = 'ENG';
    this.map = new HWMapJsSDK.HWMap(document.getElementById('map'), mapOptions);
  }
}