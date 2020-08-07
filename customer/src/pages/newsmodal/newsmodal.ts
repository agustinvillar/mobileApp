import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { NewsMessage } from '../../models/news';
import { NewsProvider } from '../../providers/news/news';


@Component({
  selector: 'page-newsmodal',
  templateUrl: 'newsmodal.html',
})
export class NewsmodalPage {

  menews: NewsMessage;

  constructor(public navCtrl: NavController, public navParams: NavParams, public newsProvider: NewsProvider,
    private viewCtrl: ViewController) {
    this.menews = navParams.get('news')[0];
  }

  deleteNew(){
    this.viewCtrl.dismiss();
    this.newsProvider.deleteNewForUser(this.menews);
  }
}
