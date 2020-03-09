import { Component } from '@angular/core';
import { ViewController, NavParams } from 'ionic-angular';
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
usersInTable: number = 0;

  constructor(public viewCtrl: ViewController, public navParams: NavParams) {
    this.tableFamily = this.navParams.get('tableOpeningFamily');
    for(let top of this.tableFamily.tableOpenings){
      if(!top.closed){
        this.usersInTable = this.usersInTable + 1;
      }
    }

  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }
  
}
