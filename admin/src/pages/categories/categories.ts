import { Component } from '@angular/core';
import { NavController, ActionSheetController } from 'ionic-angular';
import { CategoryDetailPage } from "../category-detail/category-detail";
import { CategoryProvider } from "../../providers/category/category";
import { CategoryStoreProvider } from "../../providers/categoryStore/categoryStore";
import { NewCategoryProvider } from "../../providers/newCategory/newCategory";
import { ItemDetailPage } from "../item-detail/item-detail";
import { ItemProvider } from "../../providers/item/item";
import { Category } from "../../models/category";
import { CategoryStore } from "../../models/categoryStore";
import { NewCategory } from "../../models/newCategory";

/*
  Generated class for the LoginPage page.

  See http://ionicframework.com/docs/v2/components/#navigation for more info on
  Ionic pages and navigation.
*/
@Component({
  selector: 'page-categories',
  templateUrl: 'categories.html',
})
export class CategoriesPage {
  categories: Array<Category>;
  categoryStore: Array<CategoryStore>;
  categorys: Array<NewCategory>;

  constructor(public nav: NavController, public actionSheetCtrl: ActionSheetController,
              public categoryProvider: CategoryProvider, public newCategoryProvider: NewCategoryProvider,
              public itemProvider: ItemProvider, public categoryStoreProvider: CategoryStoreProvider) {
    categoryProvider.all().subscribe(cats => {
      this.categories = cats;
    });
    newCategoryProvider.all().subscribe(cats => {
      this.categorys = cats;
    });
    categoryStoreProvider.all().subscribe(cats => {
      this.categoryStore = cats;
    });
    console.log(this.categoryStore);
  }

  // view item detail
  // viewCat(cat) {
  //   this.nav.push(CategoryDetailPage, {category: cat});
  // }

  viewCat(cat) {
    this.nav.push(CategoryDetailPage, {category: cat});
  }

  // go to add category page
  // addCat() {
  //   this.nav.push(CategoryDetailPage);
  // }

  // go to add category page. NOTE: NOT ANymore
  //now it goes to item-detail, passing a newcategory array
  addCat() {
  console.log(this.categorys);
    this.nav.push(ItemDetailPage, {categorys: this.categorys});
  }

  // show options
  showOptions(category) {
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Action',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => {
            // remove category
            this.categoryProvider.remove(category.id).then(() => {
              this.itemProvider.removeByCategory(category.id);
            });
          }
        }, {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            console.log('Cancel clicked');
          }
        }
      ]
    });
    actionSheet.present();
  }
}
