import { Component } from '@angular/core';
import { NavController, ModalController } from 'ionic-angular';
import { CategoryPage } from "../category/category";
import { StoreByCategoryPage } from "../storeByCategory/storeByCategory";
import { AboutPage } from "../about/about";
import { CategoriesPage } from "../categories/categories";
import { StoreProvider } from "../../providers/store/store";
import { CategoryProvider } from "../../providers/category/category";
import { MapPage } from '../map/map';
import { FiltersPage } from '../filters/filters';
import { SplashScreen } from '@ionic-native/splash-screen';
import firebase from 'firebase';
import moment from 'moment';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-home',
  templateUrl: 'home.html'
})


export class HomePage {
  // slides for slider
  public slides = [
    "assets/img/slider/fruit2.jpg",
    "assets/img/slider/sushi2.jpg",
    "assets/img/slider/entree3.jpg"
  ];

  // list of restaurant
  stores: any;
  searchTerm: String = '';
  staticStoreProvider : any;
  staticCategoryProvider: any;
  items: any;

  //lisf of filters applied
  isOpenFilter: boolean = false;
  hasAvailabilityFilter: boolean = false;

  constructor(public nav: NavController, public storeProvider: StoreProvider, public categoryProvider: CategoryProvider,
    public modalCtrl: ModalController,private splashScreen: SplashScreen) {
    this.staticStoreProvider = storeProvider;
    this.staticCategoryProvider = categoryProvider;
    this.initializeItems(this.staticStoreProvider, this.staticCategoryProvider);
  }

  // view a category
  viewCategory(store, category) {
    this.nav.push(CategoryPage, {
      store: store,
      category: category
    });
  }

  // view list categories of store
  viewRestaurant(store) {
    this.nav.push(CategoriesPage, {store: store});
  }

  // shows resto details
  seeDetails(store) {
    this.nav.push(AboutPage, {store: store});
  }

  // go to map
  goToMap() {
    this.nav.push(MapPage);
  }

  ionViewDidLoad() {
        this.setFilteredItems();
    }

    setFilteredItems() {
      console.log("items ,",this.items);
      console.log("filter ,",this.searchTerm);
        this.items = this.storeProvider.filterItems(this.searchTerm);
    }

    storeIsOpen(open, close) {
      if (open == null || close == null ){
        return false;
      }

      let now = moment();
      let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
      let beginningTime = moment(open,"HH:mm");
      let endTime = moment(close,"HH:mm");
      let currentTime = moment(currentTimeString,"HH:mm");

      let splittedCurrentTime = currentTimeString.split(':')[0];
      let splitedEndTime = close.split(':')[0];

      if (Number(splitedEndTime) < 6 ){
        if (Number(splittedCurrentTime)>6)
        {
          return (beginningTime.isBefore(currentTime));
        }
        else
        {
          return currentTime.isBefore(endTime);
        }
      }
      else
      {
        return (beginningTime.isBefore(currentTime) && currentTime.isBefore(endTime));
      }
    }

    showCategoriesFilters(){

      let filterModal = this.modalCtrl.create(StoreByCategoryPage);
      filterModal.onDidDismiss(data => {
        if (data != null){
          console.log("la categoria selecionada es ", data);
          this.stores = this.stores.filter((store) => {
            return ( store.categoryStore.find(e => e.categoryId === data));
          });
        }
        else{
          this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider);
        }
      });

      filterModal.present();
      this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider);
    }

    showFilters() {


      let filterModal = this.modalCtrl.create(FiltersPage, {hasAvailabilityFilter: this.hasAvailabilityFilter,
        isOpenFilter: this.isOpenFilter}  );
      filterModal.onDidDismiss(data => {
         console.log(data);
         console.log(this.stores);
         if (data != null)
         {
           if (data.availability){
             this.hasAvailabilityFilter = true;
             if (data.open){
               this.isOpenFilter = true;
               console.log(this.stores);
               this.stores = this.stores.filter((store) => {
               return (store.hasAvailability == data.availability && this.storeIsOpen(store.open,store.closes));
               })
             }else
             {
               this.isOpenFilter = false;
             }

             this.stores = this.stores.filter((store) => {
             return (store.hasAvailability == data.availability);
             })
           }
           else{
             this.hasAvailabilityFilter = false;
             if (data.open){
               this.isOpenFilter = data.open;
               this.stores = this.stores.filter((store) => {
               return (this.storeIsOpen(store.open,store.closes));
               })
             }

           }
         }

         if (data == null)
         {
           this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider);
           this.isOpenFilter = false;
           this.hasAvailabilityFilter = false;
         }
      });

      filterModal.present();
      this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider);
  }

  showStoresByCategories(){
    this.nav.push(StoreByCategoryPage);
  }

  initializeItems(storeProvider, categoryProvider) {
        storeProvider.all().subscribe(snapshot => {
        this.stores = snapshot;

        // convert children categories to array
        this.stores.forEach((value, key) => {
          // TODO limit by 6 cats
          categoryProvider.all(value.id).subscribe(cats => this.stores[key].cats = cats);
        });
      });
     }

  triggerInput( ev: any ) {
        // Reset items back to all of the items
        //this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider);
        // set val to the value of the searchbar
        let val = ev.target.value;
        // if the value is an empty string don't filter the items
        if (val && val.trim() != '') {
            console.log('controla el stores', this.stores);
            this.stores = this.stores.filter((store) => {
            return (store.name.toLowerCase().indexOf(val.toLowerCase()) > -1 );
          })
        }
        if (!val || val.trim() == ''){
          this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider);
        }
    }

    onCancelSearch( ev:any){
      this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider);
    }

    doRefresh(refresher) {
      this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider);
      setTimeout(() => {
        refresher.complete();
      }, 500);
  }
}
