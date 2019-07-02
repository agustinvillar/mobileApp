import { NewCategory } from './../../models/NewCategory';
import { Component } from '@angular/core';
import { NavController,ModalController,LoadingController, AlertController } from 'ionic-angular';
import { CategoryPage } from "../category/category";
import { StoreByCategoryPage } from "../storeByCategory/storeByCategory";
import { AboutPage } from "../about/about";
import { AboutTAPage } from "../aboutTA/aboutTA";
import { CategoriesPage } from "../categories/categories";
import { StoreProvider } from "../../providers/store/store";
import { UserProvider } from "../../providers/user/user";
import { TableProvider } from "../../providers/table/table";
import { CategoryProvider } from "../../providers/category/category";
import { MapPage } from '../map/map';
import { User } from "../../models/user";
import { BookingInstance } from "../../models/BookingInstance";
import { Store } from "../../models/store";
import { TableOpening } from "../../models/tableOpening";
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
import { Geolocation } from '@ionic-native/geolocation';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { Table } from '../../models/table';
import Swal from 'sweetalert2'
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
declare let swal: any;
import { FiltersPage } from '../filters/filters';
import { forEach } from '@firebase/util';
import { TableOpeningPage } from '../tableOpening/tableOpening';
import { BarcodeScanner } from '@ionic-native/barcode-scanner';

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

  photoUndefined = "https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/mesa-restaurante-porta.jpg?alt=media&token=17990de5-5b71-4b33-b861-87b5503a3577";

  filtered: string = "";
  filteredNames: string = "";
  // list of restaurant
  user: User;
  stores: any;
  storesInList: any;
  storesWithType: any;
  searchTerm: String = '';
  staticStoreProvider : any;
  staticCategoryProvider: any;
  items: any;
  tablesOpened: Array<TableOpening>;
  tableOpeningFamily:TableOpeningFamily;
  userPosition: any;
  storeType: string = 'resto';

  scannedCode = null;
  clickedScanCode = false;
  clickedInputCode = false;
  tables: Array<Table>;
  listWithFilter: any;


  //lisf of filters applied
  isOpenFilter: boolean = false;
  hasAvailabilityFilter: boolean = false;
  orderFilter: string = "Nombre";
  favoritesFilter : boolean = false;
  filtersArray = ['hola', 'manola'];

  filterOpen:boolean = false;
  filterClose:boolean = false;
  filterName:boolean = false;
  filterPrice:boolean = false;
  filterStar:boolean = false;
  filterTa:boolean = false;
  filterAvailable:boolean = false;
  filterCeliac:boolean = false;
  filterDiabetic:boolean = false;
  filterHyper:boolean = false;
  filterCount: number = 0;
  filterPriceRange: boolean = false;
  priceRange: any = {
    upper:2500,
    lower:100
  }



  ClosefilterButtonColor : string = '#ffa07a';
  ClosefilterButtonTextColor : string = '#ffffff';
  StarfilterButtonColor : string = '#ffa07a';
  StarfilterButtonTextColor : string = '#ffffff';
  
  OpenfilterButtonColor : string = '#ffa07a';
  OpenfilterButtonTextColor : string = '#ffffff';

  AvailablefilterButtonColor : string = '#ffa07a';
  AvailablefilterButtonTextColor : string = '#ffffff';

  TAfilterButtonColor : string = '#ffa07a';
  TAfilterButtonTextColor : string = '#ffffff';
  celiacfilterButtonColor : string = '#ffa07a';
  celiacfilterButtonTextColor : string = '#ffffff';
  diabeticfilterButtonColor : string = '#ffa07a';
  diabeticfilterButtonTextColor : string = '#ffffff';
  hypertensefilterButtonColor : string = '#ffa07a';
  hypertensefilterButtonTextColor : string = '#ffffff';
  restaurantfilterButtonColor : string = '#ffa07a';
  restaurantfilterButtonTextColor : string = '#ffffff';
  noStoresInList: boolean = false;


  categoriesFiltered : Array<NewCategory>;


  constructor(public nav: NavController, public storeProvider: StoreProvider, public categoryProvider: CategoryProvider,
    public modalCtrl: ModalController, public userProvider: UserProvider, public alertCtrl: AlertController, public barcodeScanner: BarcodeScanner,
    public tableProvider: TableProvider,public events: Events, private geolocation: Geolocation, public loadingCtrl: LoadingController) {
      let loading = this.loadingCtrl.create({
        content: 'Cargando usuario ...'
      });

    

      loading.present();

      

      this.user = userProvider.getCurrentUser();
     
      //I wait until the provider call in scanCode() finishes checking the QR code and then I open a new table

      this.staticStoreProvider = storeProvider;
      this.staticCategoryProvider = categoryProvider;
     
      this.user = userProvider.getCurrentUser();
        //Agarrar el table openingn y despues mandar al langing page
          let openedTableFamily = tableProvider.getCurrentTableOpeningFamily();
        if (openedTableFamily){
            loading.dismiss();
          if(openedTableFamily!=null){
            tableProvider.getThisUsersTableOpeningInFamily();
              this.events.subscribe('FoundCurrentTableOpening', (openedTable) => {
                if (openedTable != undefined && openedTable != null){
                this.storeProvider.getStore(openedTable.storeId);
                this.nav.setRoot(TableOpeningLandingPage, {tableOpening: openedTable, tableOpeningFamily: openedTableFamily});
                }
                this.events.unsubscribe('FoundCurrentTableOpening');
              });
          }
        }

          loading.dismiss();
          let loadingResto = this.loadingCtrl.create({
            content: 'Cargando Restaurantes...'
          });
          loadingResto.present();
          this.geolocation.getCurrentPosition().then((resp) => {
            this.user.lat = resp.coords.latitude;
            this.user.long = resp.coords.longitude;
            this.initializeItems(storeProvider, this.staticCategoryProvider, loadingResto);
          });
        
    }

    openTable(table){
      let store:any;
      this.storeProvider.get(table.storeId).take(1).subscribe( store => {
        if(this.getIfOpen(store)){
        let result = this.checkifCurrentTimeIsBeforeRestaurantMarginTime(store);
        this.geolocation.getCurrentPosition().then((resp) => {
          let lat = resp.coords.latitude;
          let long = resp.coords.longitude;
          store.distanceFromUser = this.distance(lat, long, store.lat, store.long);
            if(result && store.distanceFromUser<=4 ){
                if(this.tableOpeningFamily!=null){
                  let now = moment();
                  let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
                  let tableOpening = new TableOpening();
                    tableOpening.userId=  this.tableProvider.getUserId();
                    tableOpening.storeId= store.id;
                    tableOpening.bookingId= '';
                    tableOpening.tableNumber= this.tableOpeningFamily.tableNumberId;
                    /* tableOpening.guestQuantity= this.tableOpeningFamily.customerNumber; */
                    tableOpening.closed= false;
                    tableOpening.openedAt= createdAt;
                    tableOpening.orders= [];
                    tableOpening.totalToPay = 0;
                    this.tableProvider.registerTableOpening(store, tableOpening)
                    .then((res)=>{
                    this.tableProvider.registerTableOpeningFamily(store, tableOpening, this.tableOpeningFamily);
                  }).then((res) => {
                      this.nav.setRoot(TableOpeningLandingPage, {store: store, tableOpening: tableOpening, tableOpeningFamily: this.tableOpeningFamily});
                  })
                  .catch((err) => {
                      console.log(err.message); // something bad happened
                  });
                }else{
                  this.nav.push(TableOpeningPage, {store: store, isTakeAway: false, table:table});
                }
          }else if(!result){
            Swal({
              type: 'warning',
              title: '¡Cierra Pronto!',
              text: 'El restaurante no acepta más aperturas de mesa dado que está proximo a la hora de cierre.',
              showConfirmButton: true,
            });
          }else if(store.distanceFromUser>=4){
            Swal({
              type: 'warning',
              title: '¿Fuera del Restaurante?',
              text: 'Para abrir una mesa debe encontrarse dentro del restaurante.',
              showConfirmButton: true,
            });
          }
          
        });    
      }else{
        Swal({
          type: 'warning',
          title: '¡El resto esta cerrado!',
          showConfirmButton: true,
        });
      }
      });
    }

    viewCategory(store, category) {
      this.nav.push(CategoryPage, {
        store: store,
        category: category
      });
    }


    viewRestaurant(store) {
      this.nav.push(CategoriesPage, {store: store, isTakeAway: false});
    }

    seeDetails(store) {
      if (this.storeType == 'resto'){
        this.nav.push(AboutPage, {store: store, user: this.user});
      }
      else{
        this.nav.push(AboutTAPage, {store: store});
      }
    }

    goToMap() {
      this.nav.push(MapPage);
    }

    ionViewDidLoad() {
      this.stores = this.storeProvider.getStoresFromMemory();
      this.storesInList = this.stores;
      this.setFilteredItems();
    }

    setFilteredItems() {
      this.items = this.storeProvider.filterItems(this.searchTerm);
    }
    checkIfTodayIsClosedDayCalendar(store){
      let now = moment();
      let dif;
      if(store.closedDays && store.closedDays.length != 0){
        for(let mom of store.closedDays){
          if(now.isSame(mom, 'day')){
            return false;
          }
        }
      }
      return true;
    }

    storeIsOpen(open, close, store) {

      if (open == null || close == null ){
        return false;
      }
      if(!store.availability || !this.checkIfTodayIsClosedDayCalendar(store)){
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
      if (this.favoritesFilter){
        this.storesInList =  this.storesInList.filter((store) => {
          return (store.isFav == true);
        });
      }
    }

    async showCategoriesFilters(){
      
      let filterModal = this.modalCtrl.create(StoreByCategoryPage,
        { filter: this.filtered, categoriesFiltered: this.categoriesFiltered });

      filterModal.onDidDismiss(categories => {
        if (categories != null && categories.length > 0) {
          this.categoriesFiltered = categories;
          this.storesInList = this.stores.filter(
            //Cambiar esta funcion por los metodos que trae javascript.
            //para dejarlo mas prolijo
            function (store) {
              for (let i = 0; i < store.categoryStore.length; i++) {
                const categorieInStore = store.categoryStore[i];
                for (let j = 0; j < categories.length; j++) {
                  const category = categories[j];
                  if (categorieInStore.categoryId === category.id)
                    return true;
                }
              }
              return false;
            }
          );
        }
        else {
          this.initializeItems(this.staticStoreProvider, this.staticCategoryProvider, undefined);
        }
      });

      filterModal.present();
      this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider,undefined);
    };
    isFiltered(){
     return this.categoriesFiltered && this.categoriesFiltered.length >0;
    }

    async filterByButton(data){
      if (data != this.filtered){
        this.filtered = data;
        await this.categoryProvider.getCategoryName(data).then((name) =>
        {
          this.filteredNames = name;
          this.storesInList = this.stores.filter((store) => {
            return ( store.categoryStore.find(e => e.categoryId === data));
          });
        })
      }
    }

    sign(precio: number) {
      precio = precio? precio : 0;
      var sign : string;
      if (precio <= 350) {
        sign = "$";
      } else if (precio <= 500) {
        sign = "$$";
      } else if (precio <= 750) {
        sign = "$$$";
      } else if (precio <= 1200) {
        sign = "$$$$";
      } else {
        sign = "$$$$$";
      }
      return sign;
    }

      filterStoresByType(){
        let newStoreArray = [];
        if (this.storeType == 'resto'){
          newStoreArray = this.storesInList.filter(e => e.isResto);
        }
        else{
          newStoreArray = this.storesInList.filter(e => !e.isResto && e.isTakeAway);
        }
        return newStoreArray;
      }

      showStoresByCategories(){
        this.nav.push(StoreByCategoryPage);
      }

      showFilters() {
        this.deleteAllFilters();
        let filterModal = this.modalCtrl.create(FiltersPage, {hasAvailabilityFilter: this.filterAvailable,
          isOpenFilter: this.filterOpen} );
          filterModal.onDidDismiss(data => {
            if (data != null)
            {
             if(data == "dismiss"){
                this.orderByName();
              }else{
                this.filterAvailable = data.availability;
                this.filterOpen = data.open;
                this.filterTa = data.takeAway;
                this.filterPriceRange = data.price;
                this.priceRange = data.priceRange;
                if(data.sort && data.sort !=''){
                  this.setCurrentFilter(data.sort);
                }
              }
            }
            this.resetFilters();
          });
  
          filterModal.present();
          this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider, undefined);
          this.resetFilters();
        }

      initializeItems(storeProvider, categoryProvider, loading) {
        this.stores = storeProvider. getStoresFromMemory();
        this.storesInList = this.stores;
        this.categoriesFiltered = new Array<NewCategory>();
        // let userLatLng = {lat: this.user.lat, lng: this.user.long};
        // convert children categories to array
     
        this.stores.forEach((value, key) => {
          // TODO limit by 6 cats
          this.loadValuesForStore(this.stores[key]);
          if (this.user.favorites != undefined && this.user.favorites.length > 0){
            this.stores[key].isFav = this.user.favorites.includes(value.id);
          }
          categoryProvider.all(value.id).subscribe(cats => this.stores[key].cats = cats);
       
        });
        storeProvider.subscribeToLastUpdated().subscribe(snapshot => {
          let restoToAdd = snapshot[0];
          console.log("mi resto to add",  this.stores);

          this.loadValuesForStore(restoToAdd);
          if (this.user.favorites != undefined && this.user.favorites.length > 0){
             restoToAdd.isFav = this.user.favorites.includes(restoToAdd.id);
          }
          categoryProvider.all(restoToAdd.id).subscribe(cats => restoToAdd.cats = cats);

          storeProvider.addUpdateStoreToMemory(restoToAdd);
          
          this.stores = storeProvider.getStoresFromMemory();

          this.applyFilters();
        });
        if (loading != undefined){
          loading.dismiss();
        }
      }

      loadValuesForStore(store){
        store.costPerPersonSign = this.sign(store.costPerPerson)
        //check photo
        if (store.photo == undefined){
          store.photo = this.photoUndefined;
        }
        //calculate distance from user
        let distanceCalulated = this.distance(this.user.lat, this.user.long, store.lat,store.long);
        store.distanceFromUser = this.financial(distanceCalulated);
        // let storeLatLng = {lat: this.stores[key].lat, lng: this.stores[key].long};
        //bring favorites
        this.calculateBookingHours(store);
      }



      checkifCurrentTimeIsBeforeRestaurantMarginTime(store: Store){
        var rightNow = moment();
        rightNow = moment(rightNow, "HH:mm");
        var endTime = moment(store.closes, "hh:mm");
        var startTime = moment(store.open, "hh:mm");
        if(!store.openTableMargin){
          store.openTableMargin = 60;
        }
        var resultOpen2 = -1;
        var resultEnd2 =-1;
        if(store.secondShift){
          var endTime2 = moment(store.secondCloses, "hh:mm");
          var startTime2 = moment(store.secondOpen, "hh:mm");

          var maxTime2 = endTime2.subtract(store.openTableMargin, 'minutes');
          resultOpen2 = rightNow.diff(startTime2, 'minutes', true);
          resultEnd2 = maxTime2.diff(rightNow, 'minutes', true);

          if(store.secondCloses<store.secondOpen){
            endTime2.add(1, 'day');
          }
        }
        if(store.closes<store.open){
          endTime.add(1, 'day');
        }
        
        
        var maxTime = endTime.subtract(store.openTableMargin, 'minutes');
        var resultOpen =  rightNow.diff(startTime, 'minutes', true);
        var resultEnd = maxTime.diff(rightNow, 'minutes', true);
        
        return (resultOpen> 0 && resultEnd >0) || (resultOpen2 > 0 && resultEnd2 > 0);
      }

      calculateBookingHours(store: Store){
        let timeIntervals = 0;
        let hourDiference = moment.utc(moment(store.closes, "hh:mm").diff(moment(store.open, "hh:mm"))).format("HH:mm");
        let hourDiferenceSplitted = hourDiference.split(":");
        let myHash = {};
        if (hourDiferenceSplitted[1] == "30"){
          timeIntervals++;
        }
        timeIntervals = timeIntervals + Number(hourDiferenceSplitted[0]) * 2;

        let tablesCapacity = [];
        store.tables.forEach((value, key) => {
          let foundedElements = tablesCapacity.find(e => e.tableCapacity === store.tables[key].capacity);
          if (foundedElements != undefined){
            foundedElements.quantity++;
            let newArray = tablesCapacity.filter(e => e.quantity === store.tables[key].capacity);
            newArray.push(foundedElements);
            tablesCapacity = newArray;
          }
          else{
            let element: BookingInstance = {
              tableCapacity: store.tables[key].capacity,
              quantity: 1
            };
            tablesCapacity.push(element);
          }
        });
      }

      distance(lat1, lon1, lat2, lon2) {
        let p = 0.017453292519943295;    // Math.PI / 180
        let c = Math.cos;
        let a = 0.5 - c((lat2 - lat1) * p)/2 +
        c(lat1 * p) * c(lat2 * p) *
        (1 - c((lon2 - lon1) * p))/2;

        return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
      }

      financial(x){
        return Number.parseFloat(x).toFixed(2);
      }

      orderByName(){
        // sort by name
        this.storesInList.sort(function(a, b) {
          let nameA = a.name.toUpperCase(); // ignore upper and lowercase
          let nameB = b.name.toUpperCase(); // ignore upper and lowercase
          if (nameA < nameB) {
            return -1;
          }
          if (nameA > nameB) {
            return 1;
          }
          return 0;
        });
      }

      orderByDistance(){
        this.storesInList.sort(function(a, b) {
          return a.distanceFromUser - b.distanceFromUser;
        });
      }


      orderByScore(){
        this.storesInList.sort(function(a, b) {
          return b.rating - a.rating;
        });
      }

      orderByPrice(){
        this.storesInList.sort(function(a, b) {
          return a.costPerPerson - b.costPerPerson;
        });
      }

      triggerInput( ev: any ) {
        // Reset items back to all of the items
        //this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider);
        // set val to the value of the searchbar
        let val = ev.target.value;
        this.searchTerm = val;
        this.resetFilters();
      }

      searchByWord(){
        if (this.searchTerm && this.searchTerm.trim() != '') {
          this.storesInList =  this.storesInList.filter((store) => {
            return (store.name.toLowerCase().indexOf(this.searchTerm.toLowerCase()) > -1 );
          });
        }
      }

      onCancelSearch( ev:any){
        this.searchTerm = "";
        this.resetFilters();
      }

      doRefresh(refresher) {
        // let loading = this.loadingCtrl.create({
        //   content: 'Actualizando Restaurantes...'
        // });
        // loading.present();
        this.geolocation.getCurrentPosition().then((resp) => {
          this.user.lat = resp.coords.latitude;
          this.user.long = resp.coords.longitude;
          this.initializeItems(this.staticStoreProvider, this.staticCategoryProvider, undefined);
        });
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

      restauratsMap(){
        this.nav.push(MapPage, {stores: this.stores});
      }

/* 
      orderByCloserQuick(){
        this.storesInList = this.stores;
        if(this.activeChipFilter!="close"){
          this.orderByCloser();
          this.activeChipFilter = "close";
        }else{
          this.resetSortActive();
        }
        this.searchOnFilter();
      } */


      orderByCloser(){
        this.ClosefilterButtonColor = "#ffffff";
        this.ClosefilterButtonTextColor  = "#ffa07a";
        this.orderByDistance();
      }

      orderByRating(){
        this.StarfilterButtonColor = "#ffffff";
        this.StarfilterButtonTextColor  = "#ffa07a";
        this.storesInList.sort(function(a, b) {
          return b.rating - a.rating;
        });

      }

      onlyOpen(){
        this.OpenfilterButtonColor = "#ffffff";
        this.OpenfilterButtonTextColor  = "#ffa07a";
        this.storesInList =  this.storesInList.filter((store) => {
          return ( this.getIfOpen(store));
        });
       
      }

      getIfOpen(store){
          if(store.open24Hours){
            return true;
          }else{
            if(store.secondShift){
              return this.storeIsOpen(store.open, store.close, store) || this.storeIsOpen(store.secondOpen, store.secondCloses,store);
            }else{ 
              return this.storeIsOpen(store.open, store.close, store);
            }
          }
      }

      onlyAvailable(){
        this.AvailablefilterButtonColor = "#ffffff";
        this.AvailablefilterButtonTextColor  = "#ffa07a";
        this.storesInList =  this.storesInList.filter((store) => {
          return (store.hasAvailability &&  this.getIfOpen(store));
        });
      }

      onlyTakeAway(){
        this.TAfilterButtonColor = "#ffffff";
        this.TAfilterButtonTextColor  = "#ffa07a";
        this.storesInList = this.storesInList.filter((store) => {
          return (store.isTakeAway);
        });
      }

      OrderByCeliac(){
        this.celiacfilterButtonColor = "#ffffff";
        this.celiacfilterButtonTextColor  = "#ffa07a";
        this.storesInList = this.storesInList.filter((store) => {
          return (store.isCeliac);
        });
      }

      OrderByHypertense(){
        this.hypertensefilterButtonColor = "#ffffff";
        this.hypertensefilterButtonTextColor  = "#ffa07a";
        this.storesInList = this.storesInList.filter((store) => {
          return (store.isHyperTense);
        });
      }

      filterByPriceRange(){
        this.storesInList = this.storesInList.filter((store) => {
          return store.costPerPerson <= this.priceRange.upper && store.costPerPerson >= this.priceRange.lower;
        });
      }

      OrderByDiabetic(){
        this.diabeticfilterButtonColor = "#ffffff";
        this.diabeticfilterButtonTextColor  = "#ffa07a";
        this.storesInList = this.storesInList.filter((store) => {
          return (store.isDiabetic);
        });
      }

     searchOnFilter(){
      if (this.searchTerm && this.searchTerm.trim() != '') {
          this.storesInList =  this.storesInList.filter((store) => {
            return (store.name.toLowerCase().indexOf(this.searchTerm.toLowerCase()) > -1 );
          });
        }
      }

      evaluateFilters(filter){
        this.setCurrentFilter(filter);
        this.resetFilters();
      }

      resetFilters(){
        this.filterCount = 0;
        this.resetChipFilters();
        this.orderByDistance();
        this.storesInList = this.stores;
        this.applyFilters();
        this.searchByWord();
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }

      deleteAllFilters(){
        this.filterPriceRange = false;
        this.filterOpen = false;
        this.filterClose = false;
        this.filterStar = false;
        this.filterTa = false;
        this.filterAvailable = false;
        this.filterCeliac = false;
        this.filterDiabetic= false;
        this.filterHyper= false;
        this.favoritesFilter = false;
        this.filterName = false;
        this.filterPrice = false;
        this.priceRange = {
          upper:2500,
          lower:100
        }
        this. resetFilters();
      }
     

      setCurrentFilter(filter){
        switch(filter) { 
          case "fav": { 
            this.favoritesFilter = !this.favoritesFilter;
            break;
          }
          case "name": { 
            this.filterName = ! this.filterName;
            this.filterStar = false;
            this.filterClose = false;
            this.filterPrice = false;
            break;
          } 
          case "price": { 
            this.filterPrice = ! this.filterPrice;
            this.filterStar = false;
            this.filterClose = false;
            this.filterName = false;
            break;
          }   
          case "star": { 
          this.filterStar = !this.filterStar;
          this.filterClose = false;
          this.filterPrice = false;
          this.filterName = false;
             break; 
          } 
          case "close": { 
          this.filterClose = !this.filterClose;
          this.filterStar = false;
          this.filterPrice = false;
          this.filterName = false;
            break; 
          } 
          case "open": { 
          this.filterOpen = !this.filterOpen;
       
            break; 
          } 
          case "available": { 
          this.filterAvailable = !this.filterAvailable;
          
            break; 
          } 
          case "ta": { 
           this.filterTa =!this.filterTa;
          
            break; 
          } 
          case "celiac": { 
          this.filterCeliac = !this.filterCeliac;
         
            break; 
          } 
          case "diabetic": { 
          this.filterDiabetic = !this.filterDiabetic;
         
            break; 
          } 
          case "hyper": { 
           this.filterHyper = !this.filterHyper;
          
            break; 
          } 
          default: { 
              this.storesInList = this.stores;
             break; 
          }
       } 
      }

      applyFilters(){
        this.storesInList = this.stores;
        if(this.filterPriceRange){
          this.filterByPriceRange();
          this.filterCount++;
        }
        if(this.filterAvailable){
          this.onlyAvailable();
          this.filterCount++;
        }
        if(this.filterName){
          this.orderByName();
          this.filterCount++;
        }
        if(this.filterPrice){
          this.orderByPrice();
          this.filterCount++;
        }
        if(this.favoritesFilter){
          this.filterByFav();
          this.filterCount++;
        }
        if(this.filterCeliac){
          this.OrderByCeliac();
          this.filterCount++;
        }
        if(this.filterClose){
          this.orderByCloser();
          this.filterCount++;
        }
        if(this.filterDiabetic){
          this.OrderByDiabetic();
          this.filterCount++;
        }
        if(this.filterHyper){
          this.OrderByHypertense();
          this.filterCount++;
        }
        if(this.filterOpen){
          this.onlyOpen();
          this.filterCount++;
        }
        if(this.filterStar){
          this.orderByRating();
          this.filterCount++;
        }
        if(this.filterTa){
          this.onlyTakeAway();
            this.filterCount++;
        }
      }
      

     
      resetChipFilters(){

        this.ClosefilterButtonColor = '#ffa07a';
        this.ClosefilterButtonTextColor= '#ffffff';
        this.StarfilterButtonColor = '#ffa07a';
        this.StarfilterButtonTextColor = '#ffffff';
        this.TAfilterButtonColor= '#ffa07a';
        this.TAfilterButtonTextColor = '#ffffff';
        this.celiacfilterButtonColor = '#ffa07a';
        this.celiacfilterButtonTextColor = '#ffffff';
        this.diabeticfilterButtonColor  = '#ffa07a';
        this.diabeticfilterButtonTextColor= '#ffffff';
        this.hypertensefilterButtonColor  = '#ffa07a';
        this.hypertensefilterButtonTextColor  = '#ffffff';
        this.restaurantfilterButtonColor  = '#ffa07a';
        this.restaurantfilterButtonTextColor = '#ffffff';
        this.OpenfilterButtonColor = "#ffa07a";
        this.OpenfilterButtonTextColor  = "#ffffff";
        this.AvailablefilterButtonColor = "#ffa07a";
        this.AvailablefilterButtonTextColor  = "#ffffff";

      }

     scanCode(){
 this.events.subscribe('foundTableToOpenQR', (table) => {
        if(table && table!=null){
          this.tableOpeningFamily = this.tableProvider.getCurrentTableOpeningFamily();
           if(table.isBusy && this.tableOpeningFamily==null){
            Swal({
              type: 'warning',
              title: 'Mesa Abierta',
              text: 'Si quieres unirte a la misma, pidele a la persona que la abrió que comparta la mesa',
              showConfirmButton: true,
            });
           }else{
            this.openTable(table);
           }
        }else{
          Swal({
            type: 'warning',
            title: 'Código Inválido',
            text: 'Vuelve a intentarlo o espera unos segundos.',
            showConfirmButton: true,
          });
        }
        this.clickedScanCode = false;
        this.clickedInputCode = false;
        this.events.unsubscribe('foundTableToOpenQR');
      });

      Swal({
        title: 'Unirme a una mesa',
        text: 'Escanea el codigo QR o ingresa el código debajo.',
        showConfirmButton: true,
        showCancelButton: true,
        confirmButtonColor: '#4abdac',
        confirmButtonText: 'Escanear QR',
        cancelButtonText: 'Ingresar código',
        cancelButtonColor: '#f14c13',
      }).then((result) => {
        if(!this.clickedScanCode){
          this.clickedScanCode = true;
        if (result.value) {
          this.barcodeScanner.scan().then(barcodeData => {
            if(barcodeData.text){
              this.tableProvider.getTableByQRCode(barcodeData.text);
            }else{
              Swal({
                type: 'warning',
                title: '¡Código Inválido!',
                text: 'Intenta nuevamente.',
                showConfirmButton: true,
              });
            }
          });
        }else{
            let alert = this.alertCtrl.create({
              title: 'Ingresa el Código',
              inputs: [
                {
                  name: 'Codigo',
                  placeholder: 'codigo'
                }
              ],
              buttons: [
                {
                  text: 'Cancelar',
                  role: 'cancel',
                  handler: data => {
                    this.clickedScanCode = false;
                    this.clickedInputCode = false;
                  }
                },
                {
                  text: 'Ingresar',
                  handler: data => {
                    if(!this.clickedInputCode){
                      this.clickedInputCode = true;
                      this.tableProvider.getTableByShortCode(data.Codigo);
                      this.clickedScanCode = false;
                    }
                  
                  }
                }
              ]
            });
            alert.present();
        }
      }
      });
       
      }
    }
