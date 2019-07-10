import { CategoriesPage } from './../categories/categories';
import { Component } from '@angular/core';
import { NavController, AlertController, ViewController, NavParams, Refresher } from 'ionic-angular';
import { HomePage } from "../home/home";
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
  categoriesSelected: Array<NewCategory>;
  catetories: Array<NewCategory>;
  catogoriesInList: Array<NewCategory>;
  searchTerm: string = '';
  filtered: string = '';

  constructor(public nav: NavController, public alertController: AlertController, public newCategoryProvider: NewCategoryProvider,
    public viewCtrl: ViewController, public navParams: NavParams) {
      this.categoriesSelected = navParams.get('categoriesFiltered');
      this.filtered = navParams.get('filter');
      newCategoryProvider.all().subscribe(catetories => {
      this.catetories = catetories;
      this.catogoriesInList = this.catetories;
      console.log("traigo filter",this.filtered);
      if(this.filtered && this.filtered!=""){
        this.addToFilter(this.filtered);
      }
    });


    
  }

  isAdded(categorieId: string) {
    return this.categoriesSelected.some(c => c.id == categorieId);
  }
  removeFilter(categorieId: string) {
    if (categorieId) {
      for (let i = 0; i < this.categoriesSelected.length; i++) {
        const cat = this.categoriesSelected[i];
        if (cat.id === categorieId)
          this.categoriesSelected.splice(i, 1);
      }
    }
  }

  hasItems() {
    return this.categoriesSelected == undefined || this.categoriesSelected == null ? false : this.categoriesSelected.length > 0;
  }

  addToFilter(categorieId: string) {
    if (categorieId) {
      let categorieAdded: NewCategory = this.catogoriesInList
        .filter(c => c.id === categorieId)[0]

      if (categorieAdded)
        this.categoriesSelected.push(categorieAdded);
    }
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
    this.searchTerm = '';
    this.categoriesSelected = new Array<NewCategory>();
    this.resetFilters();
    this.viewCtrl.dismiss(this.categoriesSelected);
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
