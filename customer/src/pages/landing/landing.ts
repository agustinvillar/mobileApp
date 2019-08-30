import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';

/**
 * Generated class for the LandingPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-landing',
  templateUrl: 'landing.html',
})
export class LandingPage {

  constructor(public navCtrl: NavController, public navParams: NavParams) {
  }

  ionViewDidLoad() {
    console.log('ionViewDidLoad LandingPage');
  }


  booking() {
    throw new Error("Booking no implementado");
  }
  scheduledDish() {
    throw new Error("Plato programado no implementado");
  }
  eatInRestaurant() {
    throw new Error("Comer en restaurante no implementado");
  }
  takeAway() {
    throw new Error("Take away no implementado");
  }


}
