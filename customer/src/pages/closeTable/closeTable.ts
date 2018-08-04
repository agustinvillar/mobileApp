import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { User } from "../../models/user";
import { Cart } from "../../models/cart";
import { UserProvider } from "../../providers/user/user";
import { TableProvider } from "../../providers/table/table";
import { CartPage } from '../cart/cart';


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-closeTable',
  templateUrl: 'closeTable.html'
})
export class CloseTablePage {
  isEditing = false;
  address: any;
  store: any;
  table: any;
  user: User;

  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public userProvider: UserProvider) {
              // this.store = this.navParasm.get('store');
              // this.table = this.navParasm.get('table');
              this.user = userProvider.getCurrentUser();
              this.user.hasTableOpened = false;
              userProvider.update(this.user);
  }



  backToStart(){
    this.nav.setRoot(HomePage);
  }
}
