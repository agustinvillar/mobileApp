import { Component } from '@angular/core';
import { NavController, NavParams, Platform, LoadingController } from 'ionic-angular';

@Component({
  selector: 'help-booking',
  templateUrl: 'helpBooking.html'
})

export class HelpBooking {
  Constructor(public nav: NavController, public navParams: NavParams,
    public loadingCtrl: LoadingController, public platform: Platform) {}
}
