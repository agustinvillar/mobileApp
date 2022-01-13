import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Category } from "../../models/category";
import firebase from 'firebase/app';
import 'firebase/firestore';
import { MY_CATEGORY_TITLE, SYSTEM_CATEGORY_TITLE } from '../messages';

/*
 Generated class for the CategoryProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class CategoryProvider {
  private allCategories: Array<Category>;

  constructor(public afs: AngularFirestore) {

  }
  init(){
    this.all().then(res => {
      let categories: any = res;
      this.allCategories = categories;
    })
  }
  all() {
    let cat;
    let categories = [];
    const db = firebase.firestore();
    const collection = db.collection('category');
    return new Promise((resolve, reject) => {
      collection.get().then(snapshot => {
        snapshot.forEach(doc => {
          cat = doc.data();
          cat.id = doc.id;
          categories.push(cat)
        });
        resolve(categories);
      });
    });
  }

  async returnAllCats(storeId) {
    let totalCategories = [];
    await this.getAllCategorys().then(async all => {
      let allcat: any = all;
      await this.getAllCustomCategories(storeId).then(allcustom => {
        let allcatCustom: any = allcustom
        allcatCustom.map(customCat => {
          customCat.group = MY_CATEGORY_TITLE;
          customCat.customCategory = true;
        });
        this.sortCats(allcustom);
        allcat.map(systemCat => {
          systemCat.group = SYSTEM_CATEGORY_TITLE;
        });
        this.sortCats(allcat);
        totalCategories = [...allcatCustom, ...allcat];
      });
    });
    return totalCategories;
  }

  sortCats(categories){
    categories.sort(function(a, b) {
      if (a.name > b.name) {
        return 1;
      }
      if (a.name < b.name) {
        return -1;
      }
      return 0;
    });
  }

  getAllCategorys() {
    let categories = [];
    let cat;
    const db = firebase.firestore();
    const collection = db.collection('category');
    let query = collection.orderBy('name');
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          cat = doc.data()
          cat.id = doc.id;
          categories.push(cat)
        });
        resolve(categories);
      })
    })
  }

  getAllCustomCategories(storeId) {
    let customCategories = [];
    let ccat;
    const db = firebase.firestore();
    const collection = db.collection('customCategories');
    let query = collection.where('storeId', '==', storeId).orderBy('name');
    return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          ccat = doc.data()
          ccat.id = doc.id;
          customCategories.push(ccat)
        });
        resolve(customCategories);
      })
    })
  }

  // get list of categories

  async getCategoryName(value: string): Promise<string> {
    let name = "";
    await this.afs.collection("category").doc(value).ref.get().then((docs) => {
      name = docs.data().name;
    })
    return name;
  }

  // find categories by parent category
  findParentId(parentId) {
    return this.afs.collection<Category>('categories', ref => ref.where('parentId', '==', parentId))
      .snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Category;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  get(id: string) {
    let cat;
    const db = firebase.firestore();
    const collection = db.doc('category/' + id);

    return new Promise((resolve, reject) => {
      collection.get().then(doc => {
        if (doc.data()) {
          cat = doc.data();
          cat.id = doc.id;
          resolve(cat);
        }
        reject();
      });
    });
  }

  getCategories(){
    return this.allCategories;
  }
}
