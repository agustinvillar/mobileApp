import { Component } from '@angular/core';
import { NavController, AlertController,ViewController } from 'ionic-angular';
import { HomePage } from "../home/home";
import { CheckoutLandingPage } from "../checkoutLanding/checkoutLanding";
import { NewCategory } from "../../models/NewCategory";
import { NewCategoryProvider } from "../../providers/newCategory/newCategory";

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-storeByCategory',
  templateUrl: 'storeByCategory.html'
})
export class StoreByCategoryPage {
  category: NewCategory;
  catetories: Array<NewCategory>;

  constructor(public nav: NavController, public alertController: AlertController, public newCategoryProvider: NewCategoryProvider,
    public viewCtrl: ViewController) {
    newCategoryProvider.all().subscribe(catetories => this.catetories = catetories);
  }

  // enable editing info
  goToCategory() {
    this.nav.push(HomePage);
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  // apply and hide modal
  applyFilter(categoryId: string) {
    this.viewCtrl.dismiss(categoryId);
  }
}
