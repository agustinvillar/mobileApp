import { Component } from '@angular/core';
import { NavController, MenuController, Platform, NavParams, ModalController } from 'ionic-angular';
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import * as faqQuestions from '../../providers/faqQuestions';
import { LoadingProvider } from '../../providers/loading/loading';
import { TermsAndConditions } from '../termsAndConditions/termsAndConditions';
import { SettingsProvider } from '../../providers/settings/settings';
import { UserProvider } from '../../providers/user/user';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Views } from '../../providers/enums';
import { APP_VERSION } from '../../providers/constants';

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
  prodVersion: string = APP_VERSION;
  fromHome: boolean = false;
  
  constructor(
    public nav: NavController, 
    public loadingProvider: LoadingProvider, 
    public menuCtrl: MenuController, 
    public userProvider: UserProvider,
    public navParams: NavParams, 
    public platform: Platform, 
    private modalController : ModalController, 
    public settingProvider: SettingsProvider,
    public analyticsProvider: AnalyticsProvider
  ) {
    if (this.navParams.get('fromHome')) this.fromHome = true;
    else this.fromHome = false;
    this.analyticsProvider.trackPage(Views.HELP);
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


  goToTermAndConditions(){
    const modal = this.modalController.create(TermsAndConditions);
    modal.present();
  }
}
