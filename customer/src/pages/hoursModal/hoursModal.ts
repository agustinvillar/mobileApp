import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';
import { ASAP_STRING } from '../../providers/constants';

@Component({
  selector: 'page-hoursModal',
  templateUrl: 'hoursModal.html',
})
export class HoursModalPage {
  readonly asap = ASAP_STRING;
  bookingHours: Array<string>;
  selectedHour: string = '';
  showASAP: boolean;

  constructor(public navParams: NavParams, private viewCtrl: ViewController) {
    this.bookingHours = this.navParams.get('hours');
    this.showASAP = this.navParams.get('showASAP');
    this.selectedHour = this.navParams.get('selectedHour');
  }

  selectHour(hour) {
    this.selectedHour = hour;
    this.viewCtrl.dismiss(this.selectedHour);
  }
}
