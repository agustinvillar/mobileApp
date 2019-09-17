import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { ShareAppPage } from "../shareApp/shareApp";
import { Item } from "../../models/item";
import { Store } from "../../models/store";
import {HelpTakeAwayPage} from '../helpTakeAway/helpTakeAway';
import { HelpOpenTable } from '../helpOpenTable/helpOpenTable';
import { HelpBooking } from '../helpBooking/helpBooking';
import { HelpEatOnArrival } from '../helpEatOnArrival/helpEatOnArrival';
import { LivechatPage } from '../livechat/livechat';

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
  constructor(public nav: NavController) {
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
    this.nav.push(LivechatPage);
  }
}
