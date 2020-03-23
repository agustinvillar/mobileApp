import { Component } from '@angular/core';
import { NavController, LoadingController, MenuController, Platform } from 'ionic-angular';
import { ShareAppPage } from "../shareApp/shareApp";
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import {HelpTakeAwayPage} from '../helpTakeAway/helpTakeAway';
import { HelpOpenTable } from '../helpOpenTable/helpOpenTable';
import { HelpBooking } from '../helpBooking/helpBooking';
import { HelpEatOnArrival } from '../helpEatOnArrival/helpEatOnArrival';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-help',
  templateUrl: 'help.html'
})
export class HelpPage {
  item: Item;
  size: number;
  store: Store;
  categoryPicture: any;
  isTakeAway:any;
  constructor(public nav: NavController, public loadingCtrl: LoadingController, public menuCtrl: MenuController,
    public platform: Platform) {
    platform.registerBackButtonAction(() =>{
      this.nav.pop();
    })
    menuCtrl.enable(false);
  }

  goToShare(){
    this.nav.push(ShareAppPage);
  }

  goToHelpTakeAway(){
    this.nav.push(HelpTakeAwayPage);
  }

  goToHelpOpenTable(){
    this.nav.push(HelpOpenTable);
  }

  goToHelpBooking(){
    this.nav.push(HelpBooking);
  }

  goToHelpEatOnArrival(){
    this.nav.push(HelpEatOnArrival);
  }
  
  goToLiveService(){
    let loading = this.loadingCtrl.create({
      content: 'Cargando Servicio de Soporte',
    })
    loading.present().then(d =>{
      let conversationObject = {
        appId: '27273abc08727d1ac5850d038f4d6599e',
        isUnique: true,
        withPreChat: true,
      };
      kommunicate.conversationBuilder(conversationObject, (response) =>{
        console.log('Success Responde:', response);
      }, (response)=>{
        console.log('Failure Response', response);
      });
  
    });
    loading.dismiss();
  }
}
declare var kommunicate: any;
