import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { ChatProvider } from "../../providers/chat/chat";
import { ChatDetailPage } from "../chat-detail/chat-detail";


@Component({
  selector: 'page-chats',
  templateUrl: 'chats.html'
})
export class ChatsPage {
  public chats: any;

  constructor(public nav: NavController, public chatProvider: ChatProvider) {
    this.chats = chatProvider.all();
  }

  viewChat(id) {
    this.nav.push(ChatDetailPage, { id: id });
  }
}
