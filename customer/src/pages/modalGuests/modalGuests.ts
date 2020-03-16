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
tableGuests: any = [];

  constructor(public viewCtrl: ViewController, public navParams: NavParams) {
    this.tableFamily = this.navParams.get('tableOpeningFamily');
    for(let i = 0; i < this.tableFamily.tableOpenings.length; i++){
      if(!this.tableFamily.tableOpenings[i].closed){
        this.usersInTable = this.usersInTable + 1;
      }
      if(i != 0){
        if(this.tableFamily.tableOpenings[i].userId != this.tableFamily.tableOpenings[i - 1].userId){
          this.tableGuests.push(this.tableFamily.tableOpenings[i]);
          console.log('Invitadossssssss',this.tableGuests);
        }
      }
      else{
        this.tableGuests.push(this.tableFamily.tableOpenings[i]);
      }
    }

  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }
  
}
