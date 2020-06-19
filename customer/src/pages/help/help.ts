import { Component } from '@angular/core';
import { NavController, MenuController, Platform, NavParams } from 'ionic-angular';
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import * as faqQuestions from '../../providers/faqQuestions';
import { LoadingProvider } from '../../providers/loading/loading';
import { DEPLOY_VERSION, MOBILE_PAGES} from '../../providers/constants';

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
  deployVersion: string;
  
  constructor(
    public nav: NavController, public loadingProvider: LoadingProvider, public menuCtrl: MenuController,
    public navParams: NavParams, public platform: Platform
  ) {
    platform.registerBackButtonAction(() =>{
      this.nav.pop();
    })
    menuCtrl.enable(false);
    this.deployVersion = DEPLOY_VERSION;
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
    this.nav.push(MOBILE_PAGES.SHARE_APP_PAGE);
  }

  goToHelpTakeAway(){
    this.nav.push(MOBILE_PAGES.HELP_TAKE_AWAY_PAGE);
  }

  goToHelpOpenTable(){
    this.nav.push(MOBILE_PAGES.HELP_OPEN_TABLE_PAGE);
  }

  goToHelpBooking(){
    this.nav.push(MOBILE_PAGES.HELP_BOOKING_PAGE);
  }

  goToHelpEatOnArrival(){
    this.nav.push(MOBILE_PAGES.HELP_EAT_ON_ARRIVAL_PAGE);
  }
}

