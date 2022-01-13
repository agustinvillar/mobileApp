import { Component } from '@angular/core';
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
import { LogProvider } from '../../providers/log/log';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { User } from '../../models/user';
import { ErrorLog } from '../../models/ErrorLog';
import { Subscription } from 'rxjs';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LogEvents, Views } from '../../providers/enums';


declare var google;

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
    private geolocation: Geolocation,public logProvider:LogProvider, public userProvider:UserProvider, public generalProvider: GeneralProvider,
    private analyticsProvider: AnalyticsProvider
  ) {
    this.subscription = userProvider.getCurrent().subscribe(user =>{
      this.user = user;
    });
    this.analyticsProvider.trackPage(Views.STORE_MAP);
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
        this.analyticsProvider.logEvent(LogEvents.ERROR_POSITION_STORE_MAP);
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
    let latitude = position.coords.latitude;
    let longitude = position.coords.longitude;
    
    // create a new map by passing HTMLElement
    let mapEle: HTMLElement = document.getElementById('map');

    // create LatLng object
    let myLatLng = {lat: latitude, lng: longitude};

    // create map
    this.map = new google.maps.Map(mapEle, {
      center: myLatLng,
      zoom: 12
    });
  }
}