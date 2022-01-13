import { Component } from '@angular/core';
import { NavController, ViewController, NavParams, Platform } from 'ionic-angular';
import { HomePage } from "../home/home";
import { NewCategory } from "../../models/newCategory";
import { NewCategoryProvider } from "../../providers/newCategory/newCategory";
import { Subscription } from 'rxjs';
import { CATEGORY_ROUTE, DEFAULT_CUSTOM_CAT_IMG, DEFAULT_IMG_PLACEHOLDER } from "../../providers/constants";
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Views } from '../../providers/enums';

@Component({
  selector: 'page-filterByCategory',
  templateUrl: 'filterByCategory.html'
})
export class FilterByCategoryPage {
  readonly DEFAULT_IMG_PLACEHOLDER: string = DEFAULT_IMG_PLACEHOLDER;
  categoriesSelected: Array<NewCategory>;
  categories: Array<NewCategory>;
  categoriesInList: Array<NewCategory>;
  searchTerm: string = '';
  filtered: string = '';
  subscription: Subscription;
  constructor(
      public nav: NavController, 
      public analyticsProvider: AnalyticsProvider,
      public newCategoryProvider: NewCategoryProvider,
      public viewCtrl: ViewController, 
      public navParams: NavParams, 
      public platform: Platform) {
      platform.registerBackButtonAction(() => {
          viewCtrl.dismiss();
      })
      this.categoriesSelected = navParams.get('categoriesFiltered');
      this.filtered = navParams.get('filter');
      this.subscription = newCategoryProvider.all().subscribe(categories => {
          this.categories = categories.filter(category => {
              return category.storesWithCat && category.storesWithCat.length>0;
          });
          this.categoriesInList = this.categories;
          if (this.filtered && this.filtered != "") {
              this.addToFilter(this.filtered);
          }
      });
      this.analyticsProvider.trackPage(Views.FILTER_CATEGORY);
  }
  ionViewWillLave() {
      if (this.subscription) {
          this.subscription.unsubscribe();
      }
  }
  toogleFilter(categoryId: string) {
      this.isAdded(categoryId) ? this.removeFilter(categoryId) : this.addToFilter(categoryId);
  }
  isAdded(categoryId: string) {
      return this.categoriesSelected.some(c => c.id == categoryId);
  }
  addToFilter(categoryId: string) {
      if (categoryId) {
          let categorieAdded: NewCategory = this.categoriesInList
              .filter(c => c.id === categoryId)[0]
          if (categorieAdded)
              this.categoriesSelected.push(categorieAdded);
      }
  }
  removeFilter(categoryId: string) {
      if (categoryId) {
          for (let i = 0; i<this.categoriesSelected.length; i++) {
              const cat = this.categoriesSelected[i];
              if (cat.id === categoryId)
                  this.categoriesSelected.splice(i, 1);
          }
      }
  }
  hasItems() {
      return this.categoriesSelected == undefined || this.categoriesSelected == null ? false : this.categoriesSelected.length>0;
  }
  cleanAllFilters() {
      this.categoriesSelected = new Array<NewCategory>();
      this.filtered = "";
  }
  applyFilter() {
      this.viewCtrl.dismiss(this.categoriesSelected);
  }
  // enable editing info
  goToCategory() {
      this.nav.push(HomePage);
  }
  cancel() {
      this.viewCtrl.dismiss(this.categoriesSelected);
  }
  resetFilters() {
      this.categoriesInList = this.categories;
      this.searchByName();
  }
  searchByName() {
      this.categoriesInList = this.categories.filter((store) => {
          return (store.name
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, "") //Para buscar tildes
              .toLowerCase()
              .indexOf(this.searchTerm.toLowerCase().trim()))>-1;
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
  /**
   * get Icon image
   * @param image 
   * @returns 
   */
  getIcon(image) {
    if (!image) {
      return  DEFAULT_CUSTOM_CAT_IMG;
    }
    return CATEGORY_ROUTE+image;
  }
}