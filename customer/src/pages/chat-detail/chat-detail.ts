import { Component } from '@angular/core';
import { NavParams } from 'ionic-angular';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { ChatProvider } from "../../providers/chat/chat";
import { Views } from '../../providers/enums';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-chat-detail',
  templateUrl: 'chat-detail.html'
})
export class ChatDetailPage {
  public chat: any;

  constructor(
    public chatProvider: ChatProvider, 
    public navParams: NavParams, 
    public analyticsProvider: AnalyticsProvider
    ) {
    // get sample data only
    this.chat = chatProvider.get(navParams.get('id'));

    this.analyticsProvider.trackPage(Views.CHAT_DETAIL);
  }
}
