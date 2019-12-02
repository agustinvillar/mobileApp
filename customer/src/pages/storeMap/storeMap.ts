import { Component } from '@angular/core';
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
import { LogProvider } from '../../providers/log/log';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { User } from '../../models/user';


declare var google;

//@IonicPage()
@Component({
  selector: 'page-storeMap',
  templateUrl: 'storeMap.html'
})
export class StoreMapPage {

  map: any;
  user: User;

  constructor(
    private geolocation: Geolocation,public logProvider:LogProvider, public userProvider:UserProvider, public generalProvider: GeneralProvider
  ) {
    userProvider.getCurrent().subscribe(user =>{
      this.user = user;
    })
  }

  ionViewDidLoad(){
    this.getPosition();
  }

  getPosition():any{
    this.geolocation.getCurrentPosition()
    .then(response => {
      this.loadMap(response);
    })
    .catch(error =>{
      this.generalProvider.getServerIncremental().then(time =>{
        let errors = {
          error: error,
          date: time,
          userId:this.user.email,
          page:"StoreMapPage",
          function:"getPosition L32",
          module:"mobileApp"
        }
        this.logProvider.addError(
          errors
        )
          this.generalProvider.logErrors(errors).then(res =>{
              return true;
          });
          this.generalProvider.sendErrorViaEmail(errors).then(res =>{
            return true;
          });
        });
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