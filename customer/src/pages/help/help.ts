import { Component } from '@angular/core';
import { MenuController, ModalController, NavController, NavParams, Platform } from 'ionic-angular';
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import { PROD_VERSION } from '../../providers/constants';
import * as faqQuestions from '../../providers/faqQuestions';
import { LoadingProvider } from '../../providers/loading/loading';
import { SettingsProvider } from '../../providers/settings/settings';
import { UserProvider } from '../../providers/user/user';
import { HelpBooking } from '../helpBooking/helpBooking';
import { HelpEatOnArrival } from '../helpEatOnArrival/helpEatOnArrival';
import { HelpOpenTable } from '../helpOpenTable/helpOpenTable';
import { HelpTakeAwayPage } from '../helpTakeAway/helpTakeAway';
import { ShareAppPage } from "../shareApp/shareApp";
import { TermsAndConditions } from '../termsAndConditions/termsAndConditions';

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
  prodVersion: string;
  fromHome: boolean = false;
  
  constructor(
    public nav: NavController, public loadingProvider: LoadingProvider, public menuCtrl: MenuController, private userProvider: UserProvider,
    public navParams: NavParams, public platform: Platform, private modalController : ModalController, private settingProvider: SettingsProvider
  ) {
    this.prodVersion = PROD_VERSION;
    if (this.navParams.get('fromHome')) this.fromHome = true;
    else this.fromHome = false;
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() =>{
      if(this.nav.canGoBack()){
        this.nav.pop();
      }
    })
  }

  initFAQ() {
    let i = 1;
    this.faq.forEach(question => {
      question.id = i;
      i++;
    });
  }

  toggleDescription(id: number) {
    this.showDescription= (this.showDescription !== id) ? id : 0;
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

  goToTermAndConditions(){
    const modal = this.modalController.create(TermsAndConditions);
    modal.present();
  }
}

