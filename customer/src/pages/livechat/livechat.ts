import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
/**
 * Generated class for the LivechatPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-livechat',
  templateUrl: 'livechat.html',
})
export class LivechatPage {
  user: User;

  constructor(public navCtrl: NavController, public navParams: NavParams, public userProvider: UserProvider) {
    this.user = userProvider.getCurrentUser();

    let conversationObject = {
      appId: '233d0c12447314dd0356d0145acc9776',
    }
    kommunicate.conversationBuilder(conversationObject, (response) =>{
      console.log('Success Responde:', response);
    }, (response)=>{
      console.log('Failure Response', response);
    });
  }
}
declare var kommunicate: any;
