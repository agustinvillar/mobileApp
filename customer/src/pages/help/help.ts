import { Component } from '@angular/core';
import { NavController, LoadingController, MenuController, Platform, NavParams } from 'ionic-angular';
import { ShareAppPage } from "../shareApp/shareApp";
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import { HelpTakeAwayPage } from '../helpTakeAway/helpTakeAway';
import { HelpOpenTable } from '../helpOpenTable/helpOpenTable';
import { HelpBooking } from '../helpBooking/helpBooking';
import { HelpEatOnArrival } from '../helpEatOnArrival/helpEatOnArrival';
import * as faqQuestions from '../../providers/faqQuestions';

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
  showDescription: number = 0;
  faq: Array<any> = faqQuestions.data;
  
  constructor(
    public nav: NavController, public loadingCtrl: LoadingController, public menuCtrl: MenuController,
    public navParams: NavParams, public platform: Platform
  ) {
    platform.registerBackButtonAction(() =>{
      this.nav.pop();
    })
    menuCtrl.enable(true);
    if (this.navParams.get('liveChat')) { this.goToLiveService(); }

    this.initFAQ();
  }

  initFAQ() {
    let i = 1;
    this.faq.forEach(question => {
      question.id = i;
      i++;
    });
  }

  toggleDescription(name: number) {
    this.showDescription= (this.showDescription !== name) ? name : 0;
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
