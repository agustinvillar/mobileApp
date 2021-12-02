import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';
import { AnalyticsProvider } from '../../providers/analytics/analytics';

@Component({
  selector: 'page-hoursModal',
  templateUrl: 'hoursModal.html',
})
export class HoursModalPage {
  bookingHours: Array<string>;
  selectedHour: string = '';

  constructor(
    public navParams: NavParams, 
    private viewCtrl: ViewController,
    public analyticsProvider: AnalyticsProvider) {
    this.bookingHours = navParams.get('hours');
    this.analyticsProvider.trackPage('HoursPage');
  }

  selectHour(hour) {
    this.selectedHour = hour;
    this.dismiss();
  }
  
  dismiss() {
    this.viewCtrl.dismiss(this.selectedHour);
  }
}
