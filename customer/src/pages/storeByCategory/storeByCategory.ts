import { Component } from '@angular/core';
import { NavController, AlertController, ViewController, NavParams } from 'ionic-angular';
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
  catogoriesInList: Array<NewCategory>;
  searchTerm: string = '';
  filtered : string = '';

  constructor(public nav: NavController, public alertController: AlertController, public newCategoryProvider: NewCategoryProvider,
    public viewCtrl: ViewController, public navParams : NavParams) {
      newCategoryProvider.all().subscribe(catetories => {
        this.catetories = catetories;
        this.catogoriesInList = this.catetories;
      });
      this.filtered = navParams.get('filter');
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

  resetFilters() {
    this.catogoriesInList = this.catetories;
    this.searchByName();
  }

  searchByName() {
    this.catogoriesInList = this.catetories.filter((store) => {
      return (store.name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, "") //Para buscar tildes
        .toLowerCase()
        .indexOf(this.searchTerm.toLowerCase().trim())) > -1;
    });
  }

  triggerInput(ev: any) {
    let val = ev.target.value;
    this.searchTerm = val;
    this.resetFilters()
  }
  onCancelSearch(ev: any) {
    this.searchTerm = '';
    this.resetFilters();
  }
}
