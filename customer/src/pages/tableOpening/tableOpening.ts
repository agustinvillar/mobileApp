import { Component } from '@angular/core';
import { NavController,NavParams } from 'ionic-angular';

import { CategoriesPage } from "../categories/categories";
import moment from 'moment';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-tableOpening',
  templateUrl: 'tableOpening.html'
})
export class TableOpeningPage {
  // working days
  myDate: any;
  store: any;
  constructor(public nav: NavController,public navParams: NavParams) {
    this.store = this.navParams.get('store');
    let now = moment();
    let currentTime = moment(now.format(), moment.ISO_8601).format("HH:mm");
    myDate = currentTime;
    }

  // shows resto details
  openTable(store) {
    this.nav.setRoot(CategoriesPage, {store: store});

  }
}
