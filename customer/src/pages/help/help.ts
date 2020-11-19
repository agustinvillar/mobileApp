import { Component } from '@angular/core';
import { NavController, MenuController, Platform, NavParams, ModalController } from 'ionic-angular';
import { ShareAppPage } from "../shareApp/shareApp";
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import { HelpTakeAwayPage } from '../helpTakeAway/helpTakeAway';
import { HelpOpenTable } from '../helpOpenTable/helpOpenTable';
import { HelpBooking } from '../helpBooking/helpBooking';
import { HelpEatOnArrival } from '../helpEatOnArrival/helpEatOnArrival';
import * as faqQuestions from '../../providers/faqQuestions';
import { LoadingProvider } from '../../providers/loading/loading';
import { DEPLOY_VERSION, PROD_VERSION} from '../../providers/constants';
import { TermsAndConditions } from '../termsAndConditions/termsAndConditions';
import { SettingsProvider } from '../../providers/settings/settings';
import { UserProvider } from '../../providers/user/user';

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
  
  constructor(
    public nav: NavController, public loadingProvider: LoadingProvider, public menuCtrl: MenuController, private userProvider: UserProvider,
    public navParams: NavParams, public platform: Platform, private modalController : ModalController, private settingProvider: SettingsProvider
  ) {
    if(this.platform.is('android')){
      this.settingProvider.getAndroidVersion().then(version => {
        this.prodVersion = version;
        menuCtrl.enable(false);
        this.initFAQ();
      });
    } else {
      this.settingProvider.getIOSVersion().then(version => {
        this.prodVersion = version;
        menuCtrl.enable(false);
        this.initFAQ();
      });
    }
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

  goToTermAndConditions(){
    const modal = this.modalController.create(TermsAndConditions);
    modal.present();
  }
}

