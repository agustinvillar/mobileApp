import { Component } from '@angular/core';
import { NavController,NavParams, ModalController,LoadingController, AlertController } from 'ionic-angular';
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
import { FiltersPage } from '../filters/filters';
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
import { TableOpeningPage } from "../tableOpening/tableOpening";
import { SplashScreen } from '@ionic-native/splash-screen';
import { Geolocation } from '@ionic-native/geolocation';
import { BarcodeScanner } from '@ionic-native/barcode-scanner';
import { NgxQRCodeModule } from 'ngx-qrcode3';
import firebase from 'firebase';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { Table } from '../../models/table';
import Swal from 'sweetalert2'
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
declare let swal: any;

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
  tables: Array<Table>;

  //lisf of filters applied
  isOpenFilter: boolean = false;
  hasAvailabilityFilter: boolean = false;
  orderFilter: string = "Nombre";
  favoritesFilter : boolean = false;
  activeChipFilter:string = "";
  filtersArray = ['hola', 'manola'];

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


  constructor(public nav: NavController, public storeProvider: StoreProvider, public categoryProvider: CategoryProvider,
    public modalCtrl: ModalController,private splashScreen: SplashScreen,public userProvider: UserProvider, public navParams: NavParams,
    public tableProvider: TableProvider,public events: Events, private geolocation: Geolocation, public loadingCtrl: LoadingController,
     private barcodeScanner:BarcodeScanner,public alertCtrl: AlertController) {
      let loading = this.loadingCtrl.create({
        content: 'Cargando usuario ...'
      });

      loading.present();
      

      this.user = userProvider.getCurrentUser();
      if (this.user.hasTableOpened){
        loading.dismiss();
        //Agarrar el table openingn y despues mandar al langing page
        console.log(" mi user", this.user);
        tableProvider.allTheOpenings().take(1).subscribe(async snapshot => {
          this.tablesOpened = snapshot;
          let openedTable = this.tablesOpened.find(e => e.closed === false);
          if (openedTable != undefined && openedTable != null){
            this.storeProvider.getStore(openedTable.storeId);
            tableProvider.setCurrentTableOpening(openedTable);
            let openedTableFamily = tableProvider.getCurrentTableOpeningFamily();
            console.log(" this is mi mesa baby", openedTableFamily);
            this.nav.setRoot(TableOpeningLandingPage, {tableOpening: openedTable, tableOpeningFamily: openedTableFamily});
          }
        });
      }
      //I wait until the provider call in scanCode() finishes checking the QR code and then I open a new table
      events.subscribe('foundTableToOpenQR', (table) => {
        if(table && table!=null){
          this.tableOpeningFamily = this.tableProvider.getCurrentTableOpeningFamily();
           if(table.isBusy && this.tableOpeningFamily==null){
            Swal({
              type: 'warning',
              title: 'La mesa ya fue abierta!',
              text: 'Si quieres unirte a la misma, pidele a la persona que la abrio que comparta la mesa',
              showConfirmButton: true,
            });
           }else{
            this.openTable(table);
           }
        }
      });


      this.staticStoreProvider = storeProvider;
      this.staticCategoryProvider = categoryProvider;
      this.user = userProvider.getCurrentUser();
        if (this.user.hasTableOpened){

          loading.dismiss();
          //Agarrar el table openingn y despues mandar al langing page
          tableProvider.allTheOpenings().take(1).subscribe(snapshot => {
            this.tablesOpened = snapshot;
            let openedTable = this.tablesOpened.find(e => e.closed === false);
            if (openedTable != undefined && openedTable != null){
              this.storeProvider.getStore(openedTable.storeId);
              this.tableProvider.setCurrentTableOpening(openedTable);
                this.nav.setRoot(TableOpeningLandingPage, {tableOpening: openedTable});
            }
          });
        }
        else
        {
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
    }

    openTable(table){
      let store:any;
      this.storeProvider.get(table.storeId).take(1).subscribe( store => {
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
              title: 'Cierra proximamente!',
              text: 'El restaurante no acepta mas aperturas de mesa dado que está proximo a la hora de cierre',
              showConfirmButton: true,
            });
          }else if(store.distanceFromUser>=4){
            Swal({
              type: 'warning',
              title: 'Muy lejos de la mesa!',
              text: 'Para abrir una mesa mediante codigo QR debe encontrarse cerca del restaurante',
              showConfirmButton: true,
            });
          }
        });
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
      this.favoritesFilter = !this.favoritesFilter;
      if (this.favoritesFilter){
        this.storesInList = this.stores.filter((store) => {
          return (store.isFav == true);
        });
      }
      else{
        this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider,undefined);
      }

    }

    showCategoriesFilters(){
      let filterModal = this.modalCtrl.create(StoreByCategoryPage);
      filterModal.onDidDismiss(data => {
        if (data != null){
          this.storesInList = this.stores.filter((store) => {
            return ( store.categoryStore.find(e => e.categoryId === data));
          });
        }
        else{

          this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider,undefined);
        }
      });

      filterModal.present();
      this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider,undefined);
    };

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

    showFilters() {


      let filterModal = this.modalCtrl.create(FiltersPage, {hasAvailabilityFilter: this.hasAvailabilityFilter,
        isOpenFilter: this.isOpenFilter, orderFilter: this.orderFilter} );
        filterModal.onDidDismiss(data => {
          console.log(data);
          console.log(this.stores);

          if (data != null)
          {
            this.resetChipFilters();
            if(data.dismiss){
              this.orderByName;
            }else{
              if (data.availability){
                this.hasAvailabilityFilter = true;
                if (data.open){
                  this.isOpenFilter = true;
                  console.log(this.stores);
                  this.storesInList = this.stores.filter((store) => {
                    return (store.hasAvailability == data.availability && this.storeIsOpen(store.open,store.closes));
                  })
                }else
                {
                  this.isOpenFilter = false;
                }

                this.storesInList = this.stores.filter((store) => {
                  return (store.hasAvailability == data.availability);
                })
              }
              else{
                this.hasAvailabilityFilter = false;
                if (data.open){
                  this.isOpenFilter = data.open;
                  this.storesInList = this.stores.filter((store) => {
                    return (this.storeIsOpen(store.open,store.closes));
                  })
                }else if(data.takeAway){
                  this.onlyTakeAway();
                  return;
                }
              }
            }

            //order
            if (data.sort == 'Nombre'){
              this.orderByName();
            }

            if (data.sort == 'Distancia'){
              this.orderByCloser();
            }

            if (data.sort == 'Puntaje'){
              this.orderByScore();
            }

            if (data.sort == 'Precios'){
              this.orderByPrice();
            }
            this.orderFilter = data.sort;
          }


          if (data == null)
          {
            this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider, undefined);
            this.isOpenFilter = false;
            this.hasAvailabilityFilter = false;
          }
        });

        filterModal.present();
        this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider, undefined);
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

      initializeItems(storeProvider, categoryProvider, loading) {

        storeProvider.all().subscribe(snapshot => {
          this.stores = snapshot;
          this.storesInList = this.stores;
          // let userLatLng = {lat: this.user.lat, lng: this.user.long};
          // convert children categories to array
          this.stores = this.filterStoresByType();
          this.stores.forEach((value, key) => {
            // TODO limit by 6 cats
            this.stores[key].costPerPersonSign = this.sign(this.stores[key].costPerPerson)
            //check photo
            if (this.stores[key].photo == undefined){
              this.stores[key].photo = this.photoUndefined;
            }
            //calculate distance from user
            let distanceCalulated = this.distance(this.user.lat, this.user.long, this.stores[key].lat, this.stores[key].long);
            this.stores[key].distanceFromUser = this.financial(distanceCalulated);
            // let storeLatLng = {lat: this.stores[key].lat, lng: this.stores[key].long};
            //bring favorites
            this.calculateBookingHours(this.stores[key]);

            if (this.user.favorites != undefined && this.user.favorites.length > 0){
              this.stores[key].isFav = this.user.favorites.includes(value.id);
            }
            categoryProvider.all(value.id).subscribe(cats => this.stores[key].cats = cats);

            console.log("distancia ,",this.stores[key].distanceFromUser <= 0.1);

            console.log("disponible ,",this.stores[key].hasAvailability == true);

          });

        });
        if (loading != undefined){
          loading.dismiss();
        }
      }

      checkifCurrentTimeIsBeforeRestaurantMarginTime(store: Store){
        var rightNow = moment();
        rightNow = moment(rightNow, "HH:mm");
        var endTime = moment(store.closes, "hh:mm");
        if(!store.openTableMargin){
          store.openTableMargin = 60;
        }
        if(store.closes<store.open){
          endTime.add(1, 'day');
        }
        var maxTime = endTime.subtract(store.openTableMargin, 'minutes');
        var result = maxTime.diff(rightNow, 'minutes', true);
        return result>0;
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
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }

      orderByFavoriteFirst(){
        this.storesInList.sort(function(a, b) {
          if(a.isFav && !b.isFav){
            return -1;
          }
          if(!a.isFav && b.isFav ){
            return 1;
          }
          return b.rating - a.rating;
        });
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }


      orderByScore(){
        this.storesInList.sort(function(a, b) {
          return b.rating - a.rating;
        });
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }

      orderByPrice(){
        this.storesInList.sort(function(a, b) {
          return a.price - b.price;
        });
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }

      triggerInput( ev: any ) {
        // Reset items back to all of the items
        //this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider);
        // set val to the value of the searchbar
        let val = ev.target.value;
        // if the value is an empty string don't filter the items
        if (val && val.trim() != '') {
          this.storesInList = this.stores.filter((store) => {
           
            return (store.name.toLowerCase().indexOf(val.toLowerCase()) > -1 );
          });
        }
        else{
          this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider,undefined);
        }
        //
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;

      }

      onCancelSearch( ev:any){
        this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider,undefined);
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


      orderByCloserQuick(){
        this.storesInList = this.stores;
        if(this.activeChipFilter!="close"){
          this.orderByCloser();
          this.activeChipFilter = "close";
        }else{
          this.resetSortActive();
        }
      }


      orderByCloser(){
        this.resetChipFilters();
        this.ClosefilterButtonColor = "#ffffff";
        this.ClosefilterButtonTextColor  = "#ffa07a";
        this.orderByDistance();
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }

      orderByRatingQuick(){
        this.storesInList = this.stores;
        if(this.activeChipFilter!="star"){
          this.orderByRating();
          this.activeChipFilter = "star";
        }else{
          this.resetSortActive();
        }
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }

      orderByRating(){
        this.resetChipFilters();
        this.StarfilterButtonColor = "#ffffff";
        this.StarfilterButtonTextColor  = "#ffa07a";
        this.orderByFavoriteFirst();
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;

      }
//
      onlyOpenQuick(){
        this.storesInList = this.stores;
        if(this.activeChipFilter!="open"){
          this.onlyOpen();
          this.activeChipFilter = "open";
        }else{
          this.resetSortActive();
        }
      }

      onlyOpen(){
        this.resetChipFilters();
        this.OpenfilterButtonColor = "#ffffff";
        this.OpenfilterButtonTextColor  = "#ffa07a";
        this.storesInList = this.stores.filter((store) => {
          return this.storeIsOpen(store.open,store.closes);
        });
      }

      onlyAvailableQuick(){
        this.storesInList = this.stores;
        if(this.activeChipFilter!="available"){
          this.onlyAvailable();
          this.activeChipFilter = "available";
        }else{
          this.resetSortActive();
        }
      }

      onlyAvailable(){
        this.resetChipFilters();
        this.AvailablefilterButtonColor = "#ffffff";
        this.AvailablefilterButtonTextColor  = "#ffa07a";
        this.storesInList = this.stores.filter((store) => {
          return (store.hasAvailability && this.storeIsOpen(store.open,store.closes));
        });
      }
//

      onlyTakeAwayQuick(){
        this.storesInList = this.stores;
        if(this.activeChipFilter!="ta"){
          this.onlyTakeAway();
          this.activeChipFilter = "ta";
        }else{
          this.resetSortActive();
        }
      }

      onlyTakeAway(){
        this.resetChipFilters();
        this.TAfilterButtonColor = "#ffffff";
        this.TAfilterButtonTextColor  = "#ffa07a";
        this.storesInList = this.stores.filter((store) => {
          return (store.isTakeAway);
        });
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }

      OrderByCeliacQuick(){
        this.storesInList = this.stores;
        if(this.activeChipFilter!="celiac"){
          this.OrderByCeliac();
          this.activeChipFilter = "celiac";
        }else{
          this.resetSortActive();
        }
      }

      OrderByCeliac(){
        this.resetChipFilters();
        this.celiacfilterButtonColor = "#ffffff";
        this.celiacfilterButtonTextColor  = "#ffa07a";
        this.storesInList = this.stores.filter((store) => {
          return (store.isCeliac);
        });
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }

      OrderByHypertenseQuick(){
        this.storesInList = this.stores;
        if(this.activeChipFilter!="hyper"){
          this.OrderByHypertense();
          this.activeChipFilter = "hyper";
        }else{
          this.resetSortActive();
        }
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }

      OrderByHypertense(){
        this.resetChipFilters();
        this.hypertensefilterButtonColor = "#ffffff";
        this.hypertensefilterButtonTextColor  = "#ffa07a";
        this.storesInList = this.stores.filter((store) => {
          return (store.isHyperTense);
        });
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }

      OrderByDiabeticQuick(){
        this.storesInList = this.stores;
        if(this.activeChipFilter!="diabetic"){
          this.OrderByDiabetic();
          this.activeChipFilter = "diabetic";
        }else{
          this.resetSortActive();
        }
      }

      OrderByDiabetic(){
        this.resetChipFilters();
        this.diabeticfilterButtonColor = "#ffffff";
        this.diabeticfilterButtonTextColor  = "#ffa07a";
        this.storesInList = this.stores.filter((store) => {
          return (store.isDiabetic);
        });
        this.noStoresInList = this.storesInList==undefined || this.storesInList.length==0;
      }

      resetSortActive(){
        this.resetChipFilters();
        this.orderByName();
        this.activeChipFilter = "";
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
      Swal({
        title: 'Unirme a una mesa!',
        text: 'Escanea el codigo QR o ingresa el codigo debajo',
        showConfirmButton: true,
        showCancelButton: true,
        confirmButtonColor: '#4abdac',
        confirmButtonText: 'Escanear QR',
        cancelButtonText: 'ingresar codigo',
        cancelButtonColor: '#f14c13',
      }).then((result) => {
        if (result.value) {
          this.barcodeScanner.scan().then(barcodeData => {
            if(barcodeData.text){
              this.tableProvider.getTableByQRCode(barcodeData.text);
            }else{
              Swal({
                type: 'warning',
                title: 'Codigo no valido',
                text: 'Intenta nuevamente',
                showConfirmButton: true,
              });
            }
          });
        }else{
            let alert = this.alertCtrl.create({
              title: 'Ingrese el Codigo',
              inputs: [
                {
                  name: 'Codigo',
                  placeholder: 'codigo'
                }
              ],
              buttons: [
                {
                  text: 'Cancel',
                  role: 'cancel',
                  handler: data => {
                   
                  }
                },
                {
                  text: 'Ingresar',
                  handler: data => {
                    this.tableProvider.getTableByShortCode(data);
                  }
                }
              ]
            });
            alert.present();
          
        }
      });
      }

      // storeTypeChanged(ev: any ){
      //   let loading = this.loadingCtrl.create({
      //     content: 'Cargando Restaurantes...'
      //   });
      //
      //   loading.present();
      //   this.initializeItems(this.staticStoreProvider, this.staticCategoryProvider, loading);
      // }
    }
