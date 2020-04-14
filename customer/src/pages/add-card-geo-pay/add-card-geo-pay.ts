import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';

/**
 * Generated class for the AddCardGeoPayPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-add-card-geo-pay',
  templateUrl: 'add-card-geo-pay.html',
})
export class AddCardGeoPayPage {

  constructor(public navCtrl: NavController, public navParams: NavParams, 
    public userProvider:UserProvider, public generalProvider:GeneralProvider) {
   let uId=  this.userProvider.getCurrentUser();
    this.generalProvider.getCards(uId).then( res=>{
      debugger;
    })
  }

  ionViewDidLoad() {
    console.log('ionViewDidLoad AddCardGeoPayPage');
  }
  

}
