import { Component } from '@angular/core';
import { NavParams } from 'ionic-angular';
import { ChatProvider } from "../../providers/chat/chat";


@Component({
  selector: 'page-chat-detail',
  templateUrl: 'chat-detail.html'
})
export class ChatDetailPage {
  public chat: any;

  constructor(public chatProvider: ChatProvider, public navParams: NavParams) {
    // get sample data only
    this.chat = chatProvider.get(navParams.get('id'));
  }
}
