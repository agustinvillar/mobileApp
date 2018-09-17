import { Component } from '@angular/core';
import { NavController } from 'ionic-angular';
import { User } from "../../models/user";
import { UserProvider } from "../../providers/user/user";
import { CreditCardAddPage } from "../creditCardAdd/creditCardAdd";
import { HomePage } from "../home/home";


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-setting',
  templateUrl: 'setting.html'
})
export class SettingPage {
  user: User;
  payMethod: Array<string>;

  constructor(public nav: NavController, public userProvider: UserProvider) {
    userProvider.getCurrent().subscribe(user => {
      this.user = user;
      this.payMethod = [];
      this.payMethod.push('************2345');
      this.payMethod.push('************2324');
      console.log('met pago ', this.payMethod);
    })
  }

  addCreditCard(){
    this.nav.push(CreditCardAddPage);
  }

  save(){
    this.nav.setRoot(HomePage);
  }
}
