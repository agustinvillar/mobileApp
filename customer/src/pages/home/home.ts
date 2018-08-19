import { Component } from '@angular/core';
import { NavController,NavParams, ModalController } from 'ionic-angular';
import { CategoryPage } from "../category/category";
import { StoreByCategoryPage } from "../storeByCategory/storeByCategory";
import { AboutPage } from "../about/about";
import { CategoriesPage } from "../categories/categories";
import { StoreProvider } from "../../providers/store/store";
import { UserProvider } from "../../providers/user/user";
import { TableProvider } from "../../providers/table/table";
import { CategoryProvider } from "../../providers/category/category";
import { MapPage } from '../map/map';
import { User } from "../../models/user";
import { TableOpening } from "../../models/tableOpening";
import { FiltersPage } from '../filters/filters';
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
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
  user: User;
  stores: any;
  searchTerm: String = '';
  staticStoreProvider : any;
  staticCategoryProvider: any;
  items: any;
  tablesOpened: Array<TableOpening>;

  //lisf of filters applied
  isOpenFilter: boolean = false;
  hasAvailabilityFilter: boolean = false;

  constructor(public nav: NavController, public storeProvider: StoreProvider, public categoryProvider: CategoryProvider,
    public modalCtrl: ModalController,private splashScreen: SplashScreen,public userProvider: UserProvider, public navParams: NavParams,
    public tableProdiver: TableProvider) {
    this.user = userProvider.getCurrentUser();
    if (this.user.hasTableOpened){
      //Agarrar el table openingn y despues mandar al langing page
      tableProdiver.allTheOpenings().subscribe(snapshot => {
        this.tablesOpened = snapshot;
        let openedTable = this.tablesOpened.find(e => e.closed === false);
        if (openedTable != undefined && openedTable != null){
          this.storeProvider.getStore(openedTable.storeId);
          tableProdiver.setCurrentTableOpening(openedTable);
          console.log("Redirigiendo al landingPage desde Home",openedTable);
          this.nav.setRoot(TableOpeningLandingPage, {tableOpening: openedTable});
        }

        });
    }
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

    filterByFav(){
      this.stores = this.stores.filter((store) => {
      return (store.isFav == true);
    });
    }

    showCategoriesFilters(){
      let filterModal = this.modalCtrl.create(StoreByCategoryPage);
      filterModal.onDidDismiss(data => {
        if (data != null){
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

          if (this.user.favorites.length > 0){
          this.stores[key].isFav = this.user.favorites.includes(value.id);
          }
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

    bookmark(store){
      if (store.isFav){
        //remove
        let newFav = this.user.favorites.filter(e => e !== store.id);
        this.user.favorites = newFav;
      }
      else{
        //add
        this.user.favorites.push(store.id);
      }
      store.isFav = !store.isFav;
      this.userProvider.update(this.user);
    }
}
