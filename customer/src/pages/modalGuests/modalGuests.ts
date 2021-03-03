import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';

@Component({
  selector: 'page-modalGuests',
  templateUrl: 'modalGuests.html',
})
export class ModalGuestsPage {
  tableFamily: TableOpeningFamily;

  constructor(private navParams: NavParams, private viewCtrl: ViewController) {
    this.tableFamily = this.navParams.get('tableOpeningFamily');
  }
  
  dismiss() {
    this.viewCtrl.dismiss();
  }
}
