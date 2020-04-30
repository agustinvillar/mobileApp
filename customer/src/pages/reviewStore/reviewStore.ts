import { Component } from '@angular/core';
import { NavController,NavParams, Platform } from 'ionic-angular';
import { TableProvider } from "../../providers/table/table";
import { StoreProvider } from "../../providers/store/store";
import { TableOpening } from "../../models/tableOpening";
import { StoreFeedback } from "../../models/storeFeedback";
import { HomePage } from "../home/home";
import moment from 'moment';
import { GeneralProvider } from '../../providers/API/general/general';
import { SwalProvider } from '../../providers/swal/swal';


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
  tableOpening: TableOpening;
  scores = [
    {     
      textM: 'Pésimo',
      textF: 'Pésima',
      value: 1
    },
    {     
      textM: 'Malo',
      textF: 'Mala',
      value: 2
    },
    {     
      textM: 'Regular',
      textF: 'Regular',
      value: 3
    },
    {     
      textM: 'Bueno',
      textF: 'Buena',
      value: 4
    },
    {     
      textM: 'Excelente',
      textF: 'Excelente',
      value: 5
    }
  ];
  
  constructor(
    public nav: NavController, public navParams: NavParams, public tableProvider: TableProvider,
    public storeProvider: StoreProvider, private generalProvider: GeneralProvider, public platform: Platform,
    private swalProvider: SwalProvider
  ) {
    this.userId = tableProvider.getUserId();
    this.store = this.navParams.get('store');
    this.generalProvider.getServerTime().then(time => {
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
    });
  }

  calculateStoreScore() {
    this.storeScore = (this.foodQuality + this.serviceSpeed + this.storeHygiene + this.price) / 4;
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
    this.storeProvider.updateRating(this.store);
    this.swalProvider.showInfo('¡Gracias por usar Menoo!', 'success', 1200, false, false, 'swal-auto-width');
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
