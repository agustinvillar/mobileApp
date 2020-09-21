import { Component } from '@angular/core';
import { NavController, MenuController, Platform, NavParams, ModalController } from 'ionic-angular';
// import { ShareAppPage } from "../shareApp/shareApp";
import { Item } from "../../models/item";
import { Store } from "../../models/store";
// import { HelpTakeAwayPage } from '../helpTakeAway/helpTakeAway';
// import { HelpOpenTable } from '../helpOpenTable/helpOpenTable';
// import { HelpBooking } from '../helpBooking/helpBooking';
// import { HelpEatOnArrival } from '../helpEatOnArrival/helpEatOnArrival';
import * as faqQuestions from '../../providers/faqQuestions';
import { LoadingProvider } from '../../providers/loading/loading';
import { DEPLOY_VERSION } from '../../providers/constants';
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
  isTakeAway: any;
  showDescription: number = 0;
  faq: Array<any> = faqQuestions.data;
  deployVersion: string;

  constructor(
    public nav: NavController, public loadingProvider: LoadingProvider, public menuCtrl: MenuController,
    public navParams: NavParams, public platform: Platform, private modalController: ModalController
  ) {
    this.helpMain();
  }

  helpMain(){
    this.menuCtrl.enable(false);
    this.deployVersion = DEPLOY_VERSION;
    this.initFAQ();
  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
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
    this.showDescription = (this.showDescription !== name) ? name : 0;
  }

  // goToShare() {
  //   this.nav.push(ShareAppPage);
  // }

  // goToHelpTakeAway() {
  //   this.nav.push(HelpTakeAwayPage);
  // }

  // goToHelpOpenTable() {
  //   this.nav.push(HelpOpenTable);
  // }

  // goToHelpBooking() {
  //   this.nav.push(HelpBooking);
  // }

  // goToHelpEatOnArrival() {
  //   this.nav.push(HelpEatOnArrival);
  // }

  goToTermAndConditions() {
    const modal = this.modalController.create(TermsAndConditions);
    modal.present();
  }
}

