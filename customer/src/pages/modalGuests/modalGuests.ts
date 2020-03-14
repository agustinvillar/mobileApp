import { Component } from '@angular/core';
import { ViewController, NavParams, Platform, Nav } from 'ionic-angular';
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

  constructor(public viewCtrl: ViewController, public navParams: NavParams, public platform: Platform,
    public nav: Nav) {
      this.platform.registerBackButtonAction(()=>{
        this.viewCtrl.dismiss();
      })
    this.tableFamily = this.navParams.get('tableOpeningFamily');
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }
  ionViewWillEnter(){
    this.platform.registerBackButtonAction(()=>{
      this.viewCtrl.dismiss();
    })
  }
  ionViewDidEnter(){
    this.platform.registerBackButtonAction(()=>{
      this.viewCtrl.dismiss();
    })
  }
  
}
