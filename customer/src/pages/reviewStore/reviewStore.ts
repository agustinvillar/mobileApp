import { Component } from '@angular/core';
import { NavController,NavParams, Platform } from 'ionic-angular';
import { TableProvider } from "../../providers/table/table";
import { StoreProvider } from "../../providers/store/store";
import { TableOpening } from "../../models/tableOpening";
import { StoreFeedback } from "../../models/storeFeedback";
import { HomePage } from "../home/home";
import moment from 'moment';
import Swal from 'sweetalert2'
import { GeneralProvider } from '../../providers/API/general/general';
import { Geolocation } from '@ionic-native/geolocation';
declare let swal: any;

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-reviewStore',
  templateUrl: 'reviewStore.html'

})
export class ReviewStorePage {
  userId: string;
  tableNumber: any;
  customerNumber: any;
  // working days
  myDate: any;
  store: any;
  foodQuality: number = 1;
  serviceSpeed: number = 1;
  price: number = 1;
  storeHygiene: number = 1;
  storeScore: number = 1;
  customberObservations: string = "";
  freeTables: any;
  tableOpening: TableOpening;
  
  constructor(public nav: NavController, public navParams: NavParams, public tableProvider: TableProvider,
    public storeProvider: StoreProvider, private generalProvider: GeneralProvider, public platform: Platform,
    public geolocation: Geolocation) {
    this.userId = tableProvider.getUserId();
    this.store = this.navParams.get('store');
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
      this.freeTables = storeProvider.getFreeTables(this.store);
    });
    this.geolocation.getCurrentPosition().then((resp) => {
      let lat = resp.coords.latitude;
      let long = resp.coords.longitude;
      let distanceCalulated = this.distance(lat, long, this.store.lat, this.store.long);
      this.store.distanceFromUser = Number(this.financial(distanceCalulated));

    });
  }

  calculateStoreScore() {
    this.storeScore = (this.foodQuality + this.serviceSpeed + this.storeHygiene + this.price) / 4;
  }

  distance(lat1, lon1, lat2, lon2) {
    let p = 0.017453292519943295;    // Math.PI / 180
    let c = Math.cos;
    let a = 0.5 - c((lat2 - lat1) * p) / 2 +
      c(lat1 * p) * c(lat2 * p) *
      (1 - c((lon2 - lon1) * p)) / 2;

    return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
  }
  // shows resto details
  submit() {
    //guardar el puntaje
    let newFeedback: StoreFeedback = {
      storeId: this.store.id,
      userId: this.userId,
      foodQuality: this.foodQuality,
      serviceSpeed: this.serviceSpeed,
      price: this.price,
      storeHygiene: this.storeHygiene,
      storeScore: this.storeScore,
      customberObservations: this.customberObservations
    };
    this.store.storeFeedbacks.push(newFeedback);
    this.store.feedbackCount++;
    if (this.customberObservations != "") {
      this.store.commentNumber++;
    }
    this.store.rating = this.calculateTotalStoreScore();
    this.store.price = this.calculateTotalStorePrice();
    this.storeProvider.update(this.store);
    Swal({
      type: 'success',
      title: 'Gracias por usar Menoo!',
      showConfirmButton: false,
      timer: 1200
    });
    this.nav.push(HomePage);
  }

  calculateTotalStoreScore() {
    let score = 0;
    for (let i = 0; i < this.store.storeFeedbacks.length; i++) {
      score = score + this.store.storeFeedbacks[i].storeScore;
    }
    score = score / this.store.feedbackCount;
    return this.financial(score);
  }

  financial(x) {
    return Number.parseFloat(x).toFixed(2);
  }

  calculateTotalStorePrice() {
    let price = 0;
    for (let i = 0; i < this.store.storeFeedbacks.length; i++) {
      price = price + this.store.storeFeedbacks[i].price;
    }
    price = price / this.store.feedbackCount;
    return this.financial(price);
  }

  ionViewWillEnter(){
    this.platform.registerBackButtonAction(() =>{
      this.nav.pop();
    })
  }

}
