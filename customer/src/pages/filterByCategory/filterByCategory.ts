import { Component } from '@angular/core';
import { NavController, ViewController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { NewCategory } from "../../models/newCategory";
import { NewCategoryProvider } from "../../providers/newCategory/newCategory";

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-filterByCategory',
  templateUrl: 'filterByCategory.html'
})
export class FilterByCategoryPage {
  categoriesSelected: Array<NewCategory>;
  categories: Array<NewCategory>;
  categoriesInList: Array<NewCategory>;
  searchTerm: string = '';
  filtered: string = '';

  constructor(public nav: NavController, public newCategoryProvider: NewCategoryProvider,
    public viewCtrl: ViewController, public navParams: NavParams) {
      this.categoriesSelected = navParams.get('categoriesFiltered');
      this.filtered = navParams.get('filter');
      newCategoryProvider.all().subscribe(categories => {
      this.categories = categories.filter(category => {
        return category.storesWithCat && category.storesWithCat.length > 0;
      });
      this.categoriesInList = this.categories;
      if(this.filtered && this.filtered!=""){
        this.addToFilter(this.filtered);
      }
    });


    
  }

  toogleFilter(categoryId: string) {
    console.log('categoryId', categoryId)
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
      for (let i = 0; i < this.categoriesSelected.length; i++) {
        const cat = this.categoriesSelected[i];
        if (cat.id === categoryId)
          this.categoriesSelected.splice(i, 1);
      }
    }
  }

  hasItems() {
    return this.categoriesSelected == undefined || this.categoriesSelected == null ? false : this.categoriesSelected.length > 0;
  }


  cleanAllFilters() {
    this.categoriesSelected = new Array<NewCategory>();
    this.filtered = "";
  }

  applyFilters() {
    this.viewCtrl.dismiss(this.categoriesSelected);
  }

  // enable editing info
  goToCategory() {
    this.nav.push(HomePage);
  }

  cancel() {
    // this.resetFilters();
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
