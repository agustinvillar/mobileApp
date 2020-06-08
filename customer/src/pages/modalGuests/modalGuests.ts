import { Component } from '@angular/core';
import { ViewController, NavParams, Platform, Nav } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { TableProvider } from '../../providers/table/table';
import { Subscription } from 'rxjs';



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
  tableFamily: TableOpeningFamily;
  usersInTable: number = 0;
  tableGuests: any = [];
  subscription: Subscription;

  constructor(public viewCtrl: ViewController, public navParams: NavParams, public platform: Platform,
    public nav: Nav, public tableProvider: TableProvider) {
    this.platform.registerBackButtonAction(() => {
      this.viewCtrl.dismiss();
    })
    this.tableFamily = this.tableProvider.getCurrentTableOpeningFamily();
    this.subscription = this.tableProvider.getTableFamilyFromId(this.tableFamily.id).subscribe(tf => {
      this.tableGuests = [];
      this.usersInTable = 0;
      this.tableFamily = tf;
      for (let i = 0; i < this.tableFamily.tableOpenings.length; i++) {
        if (!this.tableFamily.tableOpenings[i].closed) {
          this.usersInTable = this.usersInTable + 1;
        }
        this.tableGuests.push(this.tableFamily.tableOpenings[i]);
      }
    });
  }

  dismiss() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.viewCtrl.dismiss();
  }
  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      this.viewCtrl.dismiss();
    })
  }
  ionViewDidEnter() {
    this.platform.registerBackButtonAction(() => {
      this.viewCtrl.dismiss();
    })
  }
  ionViewWillLeave(){
    if (this.subscription)  this.subscription.unsubscribe();
  }

}
