import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { FormBuilder, Validators } from "@angular/forms";
import { ItemProvider } from "../../providers/item/item";
import { CategoryStoreProvider } from "../../providers/categoryStore/categoryStore";
import { Item } from "../../models/item";
import { NewCategory } from "../../models/newCategory";
import { CategoryStore } from "../../models/categoryStore";
import * as firebase from 'firebase'

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-item-detail',
  templateUrl: 'item-detail.html',
})
export class ItemDetailPage {
  isEditing = false;
  item: Item;
  categoryStore: CategoryStore;
  itemForm: any;
  sizeForm = [];
  variationForm = [];
  submitAttempt = false;
  currentNewCat: any;
  isFromCategoryCreated = false;

  totalCategories: Array<NewCategory>;

  constructor(public nav: NavController, public navParams: NavParams, public formBuilder: FormBuilder,
              public itemProvider: ItemProvider, public categoryStoreProvider: CategoryStoreProvider) {
    // define form validator
    this.itemForm = formBuilder.group({
      name: ['', Validators.compose([Validators.required])],
      sku: ['', Validators.compose([Validators.required])],
      price: ['', Validators.compose([Validators.required])],
      category: ['', Validators.compose([Validators.required])],
    });


    // set current editing item
    if (navParams.get('item')) {
      this.isEditing = true;
      this.item = navParams.get('item');

      // need to set sizes and option as array
      if (!this.item.sizes) {
        this.item.sizes = [];
      }
      if (!this.item.variations) {
        this.item.variations = [];
      }
    } else {
      console.log("por aca");
      this.item = itemProvider.defaultItem;
      if (navParams.get('category')){
        this.categoryStore =navParams.get('category');
        this.isFromCategoryCreated = true;
        this.item.category = this.categoryStore.name;
        console.log(this.item);
      }
      else
      {
        this.categoryStore = categoryStoreProvider.defaultCat;
      }

      console.log("va a agarrar el param");
      this.totalCategories = navParams.get('categorys');
    }
    console.log(this.totalCategories);
  }

  // choose file for upload
  chooseFile() {
  console.log("sube foto1");
    document.getElementById('item-thumb').click();
  }

  // upload thumb for item
  upload() {
    // Create a root reference
    console.log("sube foto2");
    let storageRef = firebase.storage().ref();

    for (let selectedFile of [(<HTMLInputElement>document.getElementById('item-thumb')).files[0]]) {
      let path = "/images/${selectedFile.name}";
      let iRef = storageRef.child(path);
      iRef.put(selectedFile).then((snapshot) => {
        this.item.thumbnail = snapshot.downloadURL;
      });
    }
  }

  // submit form
  submit() {
    this.submitAttempt = true;

    if (this.itemForm.valid) {
      // update current item
      if (this.isEditing) {
        this.itemProvider.update(this.item.id, this.item);
      } else {
        if (!this.isFromCategoryCreated){
          let catAux = this.getCategoryPhotoByName(this.item.category);
          console.log(this.item.category);
          this.categoryStore.name = this.item.category;
          this.categoryStore.itemCount = 1;
          this.categoryStore.categoryId  = catAux.id;
          this.categoryStore.thumbnail  = catAux.photo;

          let promise = new Promise((resolve, reject) => {
            this.categoryStoreProvider.addItem(this.categoryStore,this.item);
          });
        }
        else{
          this.item.categoryId = this.categoryStore.id;
          this.itemProvider.add(this.item);
        }


        //Le seteo al item el nuevo tipo de categoria (CategoryStore)
        //this.item.categoryId = this.categoryStore.categoryId;


        // console.log("va a entrar a al promise ");
        // promise.then((res) => {
        //   console.log("resolve ", res);
        //   this.item.categoryId = categoryId;
        //   this.itemProvider.add(this.item);
        //   console.log("Item se guarda con id de categoria : ", categoryId);
        // });

        // let proResuelta = Promise.this.categoryStoreProvider.add(this.categoryStore);
        // let varProm = proResuelta.then(function(error) {
        //   this.item.categoryId = categoryId;
        //   this.itemProvider.add(this.item);
        //   console.log("Item se guarda con id de categoria : ", categoryId);
        // });


        //this.itemProvider.add(this.item);
      }

      this.nav.pop();
    }
  }

  // add sizes
  addSize() {
    this.item.sizes.push({
      name: '',
      price: 0
    })
    this.sizeForm.push(this.formBuilder.group({
      name: ['', Validators.compose([Validators.required])],
      price: ['', Validators.compose([Validators.required])],
    }));
  }

  // remove size from list
  removeSize(index) {
    this.item.sizes.splice(index, 1);
  }

  // add item variation
  addOption() {
    this.item.variations.push({
      name: '',
      price: 0
    });
    this.variationForm.push(this.formBuilder.group({
      name: ['', Validators.compose([Validators.required])],
      price: ['', Validators.compose([Validators.required])],
    }));
  }

  // remove variation from list
  removeOption(index) {
    this.item.variations.splice(index, 1);
  }

  getCategoryPhotoByName(catName){
    let resultAux = this.totalCategories[0];
    this.totalCategories.forEach(function (value) {
      console.log("verifico si esta la categoria ya");
      if(value.name == catName){
        console.log("se encontro category ", value);
        resultAux = value;
      }
    });
    return resultAux;
  }
}
