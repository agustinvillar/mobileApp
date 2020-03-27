import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';

@Component({
  selector: 'page-hoursModal',
  templateUrl: 'hoursModal.html',
})
export class HoursModalPage {
  bookingHours: Array<string>;
  selectedHour: string = '';

  constructor(public navParams: NavParams, private viewCtrl: ViewController) {
    this.bookingHours = navParams.get('hours');
  }

  selectHour(hour) {
    this.selectedHour = hour;
    this.dismiss();
  }
  
  dismiss() {
    this.viewCtrl.dismiss(this.selectedHour);
  }
}
