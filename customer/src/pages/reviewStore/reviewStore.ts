import { Component } from '@angular/core';
import { NavController,NavParams,AlertController } from 'ionic-angular';
import { TableProvider } from "../../providers/table/table";
import { StoreProvider } from "../../providers/store/store";
import { UserProvider } from "../../providers/user/user";
import { CategoriesPage } from "../categories/categories";
import { TableOpening } from "../../models/tableOpening";
import { StoreFeedback } from "../../models/storeFeedback";
import { HomePage } from "../home/home";
import moment from 'moment';
import Swal from 'sweetalert2'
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
  tableNumber : any;
  customerNumber : any;
  // working days
  myDate: any;
  store: any;
  isOpen : boolean = true;
  foodQuality: number = 1;
  serviceSpeed: number = 1;
  price: number = 1;
  storeHygiene: number = 1;
  storeScore: number = 1;
  customberObservations: string = "";
  freeTables : any;
  tableOpening: TableOpening;

  constructor(public nav: NavController,public navParams: NavParams, public alertCtrl: AlertController,public tableProvider: TableProvider,
  public storeProvider: StoreProvider, public userProvider: UserProvider) {
    this.userId = tableProvider.getUserId();
    console.log("el user id...", this.userId);
    this.store = this.navParams.get('store');
    let now = moment();
    let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
    this.myDate = currentTime;
    console.log("el store es...", this.store);
    this.isOpen = this.storeIsOpen(this.store.open, this.store.closes);
    this.freeTables = storeProvider.getFreeTables(this.store);
  }

  calculateStoreScore(){
    this.storeScore = (this.foodQuality + this.serviceSpeed + this.storeHygiene + this.price)/4;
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
    if (this.customberObservations != ""){
      this.store.commentNumber++;
    }
    this.store.rating = this.calculateTotalStoreScore();
    this.store.price =  this.calculateTotalStorePrice();
    this.storeProvider.update(this.store);
    Swal({
      type: 'success',
      title: 'Gracias por usar Morfi!',
      showConfirmButton: false,
      timer: 1200
    });
    this.nav.setRoot(HomePage);
  }

  calculateTotalStoreScore(){
    let score = 0;
    for (let i = 0; i < this.store.storeFeedbacks.length; i++){
      console.log("esto es lo que suma...",this.store.storeFeedbacks[i].storeScore );
      score = score + this.store.storeFeedbacks[i].storeScore;
    }
    console.log("esto es lo que divide...",score,this.store.feedbackCount);
    score = score / this.store.feedbackCount;
    return this.financial(score);
  }

  financial(x){
    return Number.parseFloat(x).toFixed(2);
  }

  calculateTotalStorePrice(){
    let price = 0;
    for (let i = 0; i < this.store.storeFeedbacks.length; i++){
      price = price + this.store.storeFeedbacks[i].price;
    }
    price = price / this.store.feedbackCount;
    return this.financial(price);
  }

  storeIsOpen(open, close) {
    let now = moment();
    let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
    let beginningTime = moment(open,"HH:mm");
    let endTime = moment(close,"HH:mm");
    let currentTime = moment(currentTimeString,"HH:mm");

    let splittedCurrentTime = currentTimeString.split(':')[0];
    let splitedEndTime = close.split(':')[0];

    if (Number(splitedEndTime) < 6 ){
      if (Number(splittedCurrentTime)>6)
      {
        return (beginningTime.isBefore(currentTime));
      }
      else
      {
        return currentTime.isBefore(endTime);
      }
    }
    else
    {
      return (beginningTime.isBefore(currentTime) && currentTime.isBefore(endTime));
    }
  }
}
