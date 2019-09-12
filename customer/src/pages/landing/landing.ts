import { HomePage, ViewTypes } from './../home/home';
import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';

@Component({
  selector: 'page-landing',
  templateUrl: 'landing.html',
})
export class LandingPage {

  constructor(public navCtrl: NavController, public navParams: NavParams) {
  }

  booking() {
    //Reservar mesa
    this.navCtrl.push(HomePage, { viewType: ViewTypes.BOOKING });
  }
  scheduledDish() {
    //Plato programado
    this.navCtrl.push(HomePage, { viewType: ViewTypes.SCHEDULE_DISH });
  }
  eatInRestaurant() {
    //Comer en restaurante
    this.navCtrl.push(HomePage, { viewType: ViewTypes.EAT_IN_RESTAURANT });
  }
  takeAway() {
    //Takeaway
    this.navCtrl.push(HomePage, { viewType: ViewTypes.TAKE_AWAY });
  }


}
