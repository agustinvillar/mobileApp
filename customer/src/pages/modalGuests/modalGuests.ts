import { Component } from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
import * as moment from 'moment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';



/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-modalGuests',
  templateUrl: 'modalGuests.html',
})
export class ModalGuestsPage {
tableFamily:TableOpeningFamily;

  constructor(public viewCtrl: ViewController, public navParams: NavParams) {
    this.tableFamily = this.navParams.get('tableOpeningFamily');
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }
  
}
