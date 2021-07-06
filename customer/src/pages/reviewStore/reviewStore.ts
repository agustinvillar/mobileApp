import { Component } from '@angular/core';
import { NavController, NavParams, Platform } from 'ionic-angular';
import { TableProvider } from "../../providers/table/table";
import { StoreProvider } from "../../providers/store/store";
import { TableOpening } from "../../models/tableOpening";
import { StoreFeedback } from "../../models/storeFeedback";
import { HomePage } from "../home/home";
import moment from 'moment';
import { GeneralProvider } from '../../providers/API/general/general';
import { SwalProvider } from '../../providers/swal/swal';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { UserProvider } from '../../providers/user/user';
import { LandingPage } from '../landing/landing';
import { TakeAwayOpeningProvider } from '../../providers/takeAway/takeAway';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { OrderProvider } from '../../providers/order/order';
import { AnalyticsProvider } from '../../providers/analytics/analytics';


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
  foodQuality: number = 5;
  serviceSpeed: number = 5;
  price: number = 5;
  storeHygiene: number = 5;
  storeScore: number = 5;
  customberObservations: string = "";
  tableOpening: TableOpening;
  tableOpeningFamily: TableOpeningFamily;
  openingDate: string;
  openingHour: string;
  takeAwayDate: string;
  takeAwayHour: string;
  scores = [
    {
      textM: 'Pésimo',
      textF: 'Pésima',
      value: 1,
      isSelected: false
    },
    {
      textM: 'Malo',
      textF: 'Mala',
      value: 2,
      isSelected: false
    },
    {
      textM: 'Regular',
      textF: 'Regular',
      value: 3,
      isSelected: false
    },
    {
      textM: 'Bueno',
      textF: 'Buena',
      value: 4,
      isSelected: false
    },
    {
      textM: 'Excelente',
      textF: 'Excelente',
      value: 5,
      isSelected: true
    }
  ];

  constructor(
    public nav: NavController, public navParams: NavParams, public tableProvider: TableProvider, public takeAwayProvider: TakeAwayOpeningProvider,
    public storeProvider: StoreProvider, private generalProvider: GeneralProvider, public platform: Platform,
    private swalProvider: SwalProvider, public userProvider:UserProvider, public orderProvider: OrderProvider,
    private analyticsProvider: AnalyticsProvider
  ) {
    this.init();
  }

  async init(){
    this.store = this.navParams.get('store');
    const time = await this.generalProvider.getServerTime();
      let now = moment(time, 'YYYY-MM-DD HH:mm');
      let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
      this.myDate = currentTime;
    let tableOpening = this.navParams.get("tableOpening");
    let takeAwayOpening = this.navParams.get("takeAwayOpening");
    
    if(this.navParams.get("takeAwayOpening")){
      this.userId = this.takeAwayProvider.getUserId();
      let date: string[];
      date = takeAwayOpening.orderDate.split(" ");
      this.openingDate = date[0];
      this.openingHour = date[1];
    }
    else if(this.navParams.get("tableOpening")){
      this.userId = this.tableProvider.getUserId();
      let date: string[];
      date = tableOpening.openedAt.split(" ");
      this.openingDate = date[0];
      this.openingHour = date[1];
    }
    this.analyticsProvider.logButtonClicked('mn_displayRatingPage', 'REVIEWSTORE');
  }

  calculateStoreScore() {
    this.storeScore = (this.foodQuality + this.serviceSpeed + this.storeHygiene + this.price) / 4;
  }

  // shows resto details
  submit() {
    //guardar el puntaje
    let order = this.navParams.get("order");
    if(order) this.orderProvider.review(order.id);
    let newFeedback: StoreFeedback = {
      storeId: this.store.id,
      userId: this.userId,
      foodQuality: this.foodQuality,
      serviceSpeed: this.serviceSpeed,
      price: this.price,
      storeHygiene: this.storeHygiene,
      storeScore: this.storeScore,
      customberObservations: this.customberObservations,
      date: moment(new Date()).format("DD/MM/YYYY HH:mm")
    };
    this.store.storeFeedbacks.push(newFeedback);
    this.store.feedbackCount++;
    if (this.customberObservations != "") {
      this.store.commentNumber++;
    }
    this.store.rating = this.calculateTotalStoreScore();
    this.store.price = this.calculateTotalStorePrice();
    this.setClosedTableQuestion();
    this.storeProvider.updateReviewRating(this.store);
    this.analyticsProvider.logButtonClicked('mn_rateStay', 'REVIEWSTORE');
    this.swalProvider.showInfo('¡Gracias por usar Menoo!', 'success', 1200, false, 'swal-auto-width');
    this.nav.setRoot(LandingPage);
    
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

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      if(this.nav.canGoBack()){
        this.nav.pop();
      }
    })
  }

  setClosedTableQuestion() {
    this.tableProvider.stopSubscriptionToTableFamily();
    this.userProvider.removeCurrentFamilyFromUser();
    this.tableProvider.setFirsTimeHeard(true);
  }

}
