import { NewCategory } from './../../models/NewCategory';
import { Component } from '@angular/core';
import { NavController, ModalController, LoadingController, AlertController, NavParams, MenuController, Item, Platform, registerModeConfigs } from 'ionic-angular';
import { CategoryPage } from "../category/category";
import { StoreByCategoryPage } from "../storeByCategory/storeByCategory";
import { AboutPage } from "../about/about";
import { AboutTAPage } from "../aboutTA/aboutTA";
import { CategoriesPage } from "../categories/categories";
import { StoreProvider } from "../../providers/store/store";
import { UserProvider, ViewTypes } from "../../providers/user/user";
import { TableProvider } from "../../providers/table/table";
import { CategoryProvider } from "../../providers/category/category";
import { CommonCodeProvider } from "../../providers/commonCode/commonCode";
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
import { FiltersPage } from '../filters/filters';
import { TableOpeningPage } from '../tableOpening/tableOpening';
import { BarcodeScanner } from '@ionic-native/barcode-scanner';
import { SplashScreen } from '@ionic-native/splash-screen';
import { TakeAwayOpeningProvider } from '../../providers/takeAway/takeAway';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { OrderProvider } from '../../providers/order/order';
import { Order } from '../../models/order';
import { AngularFirestore } from 'angularfire2/firestore';
import { ModalOrderPage } from '../modal-order/modal-order';
import { ItemProvider } from '../../providers/item/item';
import { BookingProvider } from '../../providers/booking/booking';
import { Bookings } from '../../models/bookings';
import { ModalqrPage } from '../modalqr/modalqr';
import { LandingPage } from '../landing/landing';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';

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
  rest: Store;
  filteredNames: string = "";
  // list of restaurant
  user: User;
  orders: Order;
  currentTA: Array<Order>
  totalHour: any;
  store: Store;
  storename: any;
  today: string;
  time: any;
  eating: any;
  staturord: any;
  tA: TakeAwayOpening;
  stores: any;
  storesInList: any;
  storesWithType: any;
  searchTerm: String = '';
  staticStoreProvider: any;
  staticCategoryProvider: any;
  items: any;
  tablesOpened: Array<TableOpening>;
  tableOpeningFamily: TableOpeningFamily;
  userPosition: any;
  daynow: string;
  tanow: string;
  storeType: string = 'resto';
  didTakeAway: any;
  scannedCode = null;
  moreHours = false;
  clickedScanCode = false;
  clickedInputCode = false;
  tables: Array<Table>;
  listWithFilter: any;
  itemList: any;
  userBookings: any;


  //lisf of filters applied
  isOpenFilter: boolean = false;
  hasAvailabilityFilter: boolean = false;
  orderFilter: string = "Nombre";
  favoritesFilter: boolean = false;
  filtersArray = ['hola', 'manola'];

  filterOpen: boolean = false;
  filterClose: boolean = false;
  filterName: boolean = false;
  filterPrice: boolean = false;
  filterStar: boolean = false;
  filterAvailable: boolean = false;
  filterCeliac: boolean = false;
  filterDiabetic: boolean = false;
  filterHyper: boolean = false;
  filterPromotion: boolean = false;
  filterCategories: boolean = false;
  filterSingleCategory: boolean = false;
  filterCount: number = 0;
  filterPriceRange: boolean = false;
  priceRange: any = {
    upper: 2500,
    lower: 100
  }



  ClosefilterButtonColor: string = '#ffa07a';
  ClosefilterButtonTextColor: string = '#ffffff';
  StarfilterButtonColor: string = '#ffa07a';
  StarfilterButtonTextColor: string = '#ffffff';

  OpenfilterButtonColor: string = '#ffa07a';
  OpenfilterButtonTextColor: string = '#ffffff';

  AvailablefilterButtonColor: string = '#ffa07a';
  AvailablefilterButtonTextColor: string = '#ffffff';

  TAfilterButtonColor: string = '#ffa07a';
  TAfilterButtonTextColor: string = '#ffffff';
  celiacfilterButtonColor: string = '#ffa07a';
  celiacfilterButtonTextColor: string = '#ffffff';
  diabeticfilterButtonColor: string = '#ffa07a';
  diabeticfilterButtonTextColor: string = '#ffffff';
  hypertensefilterButtonColor: string = '#ffa07a';
  hypertensefilterButtonTextColor: string = '#ffffff';
  promotionfilterButtonColor: string = '#ffa07a';
  promotionfilterButtonTextColor: string = '#ffffff';
  restaurantfilterButtonColor: string = '#ffa07a';
  barcodeData: any;
  restaurantfilterButtonTextColor: string = '#ffffff';
  noStoresInList: boolean = false;
  viewType: ViewTypes;
  pageTitle: string = 'Menoo';
  categoriesFiltered: Array<NewCategory>;
  arrayTakeAway: any;
  navigation: number = 0;
  testingEnvironment:boolean;


  constructor(public nav: NavController, public storeProvider: StoreProvider, public categoryProvider: CategoryProvider,

    public modalCtrl: ModalController, private splashScreen: SplashScreen, public userProvider: UserProvider, public navParams: NavParams,
    public tableProvider: TableProvider, public events: Events, private geolocation: Geolocation, public loadingCtrl: LoadingController,
    private barcodeScanner: BarcodeScanner, public alertCtrl: AlertController, public commonCodeProvider: CommonCodeProvider, public takeAwayProvider: TakeAwayOpeningProvider,
    public orderProvider: OrderProvider, public afs: AngularFirestore, public menuCtrl: MenuController,
    public itemProvider: ItemProvider, public bookingProvider: BookingProvider, private generalProvider: GeneralProvider,
    public settingsProvider:SettingsProvider, public platform: Platform, public navCtrl: NavController) {
    let loading = this.loadingCtrl.create({
      content: 'Cargando restaurantes ...'
    });
    loading.present();
    platform.registerBackButtonAction(() =>{
        this.navCtrl.setRoot(LandingPage);
    });
    events.subscribe('menu:closed', () =>{
      platform.registerBackButtonAction(() =>{
        this.navCtrl.pop();
      });
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
    events.subscribe('menu:opened', () =>{
      platform.registerBackButtonAction(() =>{
        this.menuCtrl.close();
      });
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
    this.today = moment(moment.now()).format("DD [de] MMM");

    this.viewType = this.userProvider.getNavigation();

    //I wait until the provider call in scanCode() finishes checking the QR code and then I open a new table

    this.user = userProvider.getCurrentUser();
    this.applyNavigation();
    this.bookingProvider.allCreatedBookingsFromUser(this.userProvider.getUid()).then((books) => {
      this.userBookings = books;
      if (this.userBookings) {
        this.userBookings = this.userBookings.filter(book => {
          return !book.stayConfirmed && !book.bookingDisabled && book.bookingState != "eliminada" && book.bookingState != "caducada" && book.bookingState != "cancelada"
        });
      }
    });
    this.getCurrentOrder2();
    this.testingEnvironment = this.settingsProvider.getTestingEnvironment();
    loading.dismiss();
    this.events.subscribe("loadedRestos", restos => {
      this.stores = restos;
      console.log(restos);
      this.storesInList = this.stores;
      this.initializeItems(null);
      this.setFilteredItems();
    });
    this.events.subscribe("restoLastUpdate", restoToAdd => {
      this.loadValuesForStore(restoToAdd);
      if (this.user.favorites != undefined && this.user.favorites.length > 0) {
        restoToAdd.isFav = this.user.favorites.includes(restoToAdd.id);
      }
      this.generalProvider.getServerTime().then(time => {
        restoToAdd.canIopen = this.getIfOpen(restoToAdd, time);
        this.events.publish("restoUpdate", restoToAdd);
        this.stores = storeProvider.getStoresFromMemory();
        this.applyFilters(time);
      });
    });
  }
  applyNavigation() {
    switch (this.userProvider.getNavigation()) {
      case ViewTypes.BOOKING: {
        this.navigation = 0
        break;
      }
      case ViewTypes.EAT_IN_RESTAURANT: {
        this.navigation = 1
        break;
      }
      case ViewTypes.TAKE_AWAY: {
        this.navigation = 2
        break;
      }
    }
  }
  ionViewDidEnter(){
    this.menuCtrl.enable(true);
    let menu = this.menuCtrl.get('myMenu')
    menu.swipeEnable(true);
   }
  openTable(table) {
    let store: any;
    let subs = this.storeProvider.get(table.storeId).subscribe(store => {
      subs.unsubscribe();
      this.generalProvider.getServerTime().then(time => {
        if (this.getIfOpen(store, time)) {
          let result = this.commonCodeProvider.checkifCurrentTimeIsBeforeRestaurantMarginTime(store, time);
          store.distanceFromUser = this.distance(this.user.lat, this.user.long, store.lat, store.long);
          if (result && store.distanceFromUser <= 4) {
            if (this.tableOpeningFamily != null) {
              this.generalProvider.getServerTime().then(time => {
                let now = moment(time, 'YYYY-MM-DD HH:mm');
                let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
                let tableOpening = new TableOpening();
                tableOpening.userId = this.tableProvider.getUserId();
                tableOpening.storeId = store.id;
                tableOpening.bookingId = '';
                tableOpening.tableNumber = this.tableOpeningFamily.tableNumberId;
                tableOpening.tableCapacity = this.tableOpeningFamily.tableCapacity;
                tableOpening.userName = this.user.name;
                tableOpening.closed = false;
                tableOpening.openedAt = createdAt;
                tableOpening.orders = [];
                tableOpening.totalToPay = 0;
                this.tableProvider.registerTableOpening(store, tableOpening)
                  .then((res) => {
                    this.tableProvider.registerTableOpeningFamily(store, tableOpening, this.tableOpeningFamily);
                  }).then((res) => {
                    this.nav.push(TableOpeningLandingPage, { store: store, tableOpening: tableOpening, tableOpeningFamily: this.tableOpeningFamily });
                  })
                  .catch((err) => {
                    console.log(err.message);
                  });
              });
            } else {
              this.nav.push(TableOpeningPage, { store: store, isTakeAway: false, table: table });
            }
          } else if (!result) {
            Swal({
              type: 'warning',
              title: '¡Cierra Pronto!',
              text: 'El restaurante no acepta más aperturas de mesa dado que está proximo a la hora de cierre.',
              showConfirmButton: true,
            });
          } else if (store.distanceFromUser >= 4) {
            Swal({
              type: 'warning',
              title: '¿Fuera del Restaurante?',
              text: 'Para abrir una mesa debe encontrarse dentro del restaurante.',
              showConfirmButton: true,
            });
          }
        } else {
          Swal({
            type: 'warning',
            title: '¡El resto esta cerrado!',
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
    this.nav.push(CategoriesPage, { store: store, isTakeAway: false });
  }

  seeDetails(store) {
    this.generalProvider.getServerTime().then(time => {
      if (this.getIfOpen(store, time) || this.navigation != 1) {
        if (this.storeType == 'resto') {
          this.nav.push(AboutPage, { store: store, user: this.user });
        }
        else {
          this.nav.push(AboutTAPage, { store: store });
        }
      } else if (this.navigation == 1) {
        Swal({
          type: 'warning',
          title: '¡Cerro!',
          text: 'El restaurante acaba de cerrar',
          showConfirmButton: true,
        });
      }
    });
  }

  goToMap() {
    this.nav.push(MapPage);
  }

  ionViewDidLoad() {
    this.stores = this.storeProvider.getStoresFromMemory();
    this.storesInList = this.stores;
    console.log( this.stores);
    this.initializeItems(null);
    this.setFilteredItems();
  }

  setFilteredItems() {
    this.items = this.storeProvider.filterItems(this.searchTerm);
  }

  storeIsOpen(open, close, store, time) {
    return this.commonCodeProvider.storeIsOpen(open, close, store, time);
  }

  filterByFav() {
    if (this.favoritesFilter) {
      this.storesInList = this.storesInList.filter((store) => {
        return (store.isFav == true);
      });
    }
  }

  async showCategoriesFilters() {
    this.filterSingleCategory = false;
    let filterModal = this.modalCtrl.create(StoreByCategoryPage,
      { filter: this.filtered, categoriesFiltered: this.categoriesFiltered });

    filterModal.onDidDismiss(categories => {
      this.categoriesFiltered = categories;
      this.filterSingleCategory = false;
      this.filtered = "";
      this.resetFilters();
    });
    filterModal.present();
  };


  filterBySelectedCategories() {
    let hasAll = true;
    let hasOne = false;
    this.storesInList = this.storesInList.filter(
      //Cambiar esta funcion por los metodos que trae javascript.
      (store) => {
        for (let j = 0; j < this.categoriesFiltered.length; j++) {
          hasOne = false;
          const category = this.categoriesFiltered[j];
          for (let i = 0; i < store.categoryStore.length; i++) {
            const categorieInStore = store.categoryStore[i];
            if (categorieInStore.categoryId === category.id) {
              hasOne = true;
            }
          }
          if (!hasOne) {
            return false;
          }
          hasAll = hasAll && hasOne;
        }
        return hasAll;
      }
    );
  }



  isFiltered() {
    this.filterCategories = this.categoriesFiltered && this.categoriesFiltered.length > 0;
  }

  filterByButton(data) {
    this.filterSingleCategory = true;
    this.filterCategories = false;
    if (data != this.filtered) {
      this.filtered = data;
    }
    this.resetFilters();
  }

  filterBySingleCat() {
    this.storesInList = this.storesInList.filter((store) => {
      if (store.categoryStore) {
        return (store.categoryStore.find(e => e.categoryId === this.filtered));
      }
      return false;
    });
  }



  sign(precio: number) {
    precio = precio ? precio : 0;
    var sign: string;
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

  filterStoresByType() {
    let newStoreArray = [];
    if (this.storeType == 'resto') {
      newStoreArray = this.storesInList.filter(e => e.isResto);
    }
    else {
      newStoreArray = this.storesInList.filter(e => !e.isResto && e.isTakeAway);
    }
    return newStoreArray;
  }

  showStoresByCategories() {
    this.nav.push(StoreByCategoryPage);
  }

  showFilters() {
    this.deleteAllFilters();
    let filterModal = this.modalCtrl.create(FiltersPage, {
      hasAvailabilityFilter: this.filterAvailable,
      isOpenFilter: this.filterOpen
    });
    filterModal.onDidDismiss(data => {
      if (data != null) {
        if (data == "dismiss") {
          this.orderByName();
        } else {
          this.filterAvailable = data.availability;
          this.filterOpen = data.open;
          this.filterPriceRange = data.price;
          this.priceRange = data.priceRange;
          if (data.sort && data.sort != '') {
            this.setCurrentFilter(data.sort);
          }
        }
      }
      this.resetFilters();
    });

    filterModal.present();
    this.initializeItems(undefined);
    this.resetFilters();
  }

  initializeItems(loading) {
    this.stores = this.storeProvider.getStoresFromMemory();
    this.storesInList = this.stores;
    this.generalProvider.getServerTime().then(time => {
      this.applyViewToRestosList(time);
      this.categoriesFiltered = new Array<NewCategory>();
      this.itemProvider.all(this.itemList).then(items => {
        this.itemList = items;
      })
      // let userLatLng = {lat: this.user.lat, lng: this.user.long};
      // convert children categories to array
      this.loadClosedOpenStatusForRestos();
      this.stores.forEach((value, key) => {
        // TODO limit by 6 cats
        this.loadValuesForStore(this.stores[key]);
        if (this.user.favorites != undefined && this.user.favorites.length > 0) {
          this.stores[key].isFav = this.user.favorites.includes(value.id);
        }
        this.categoryProvider.all(value.id).subscribe(cats => this.stores[key].cats = cats);
  
      });
      this.noStoresInList = this.storesInList == undefined || this.storesInList.length == 0;
      if (loading != undefined) {
        loading.dismiss();
      }
    });
  }

  applyViewToRestosList(time) {
      switch (this.userProvider.getNavigation()) {
        case ViewTypes.BOOKING: {
          this.pageTitle = "Reservar"
          this.storesInList = this.storesInList.filter((store) => {
            return (store.isResto && !store.disableBookings);
          });
          break;
        }
        case ViewTypes.EAT_IN_RESTAURANT: {
          this.pageTitle = "Comer en Restaurante"
          this.storesInList = this.storesInList.filter((store) => {
            return (store.isResto && store.distanceFromUser <= 4 && this.getIfOpen(store, time));
          });
          break;
        }
        case ViewTypes.TAKE_AWAY: {
          this.pageTitle = "Take Away"
          this.storesInList = this.storesInList.filter((store) => {
            return (store.isTakeAway);
          });
          break;
        }
      }
      this.noStoresInList = this.storesInList == undefined || this.storesInList.length == 0;
  }

  loadClosedOpenStatusForRestos() {
    this.generalProvider.getServerTime().then(time => {
      this.stores = this.storeProvider.getStoresFromMemory();
      this.stores.forEach((value, key) => {
        this.stores[key].canIopen = this.getIfOpen(this.stores[key], time);
      });
    });
  }

  loadValuesForStore(store) {
    store.costPerPersonSign = this.sign(store.costPerPerson)
    //check photo
    if (store.photo == undefined) {
      store.photo = this.photoUndefined;
    }
    //calculate distance from user
    let distanceCalulated = this.distance(this.user.lat, this.user.long, store.lat, store.long);
    store.distanceFromUser = this.financial(distanceCalulated);
    // let storeLatLng = {lat: this.stores[key].lat, lng: this.stores[key].long};
    //bring favorites

    this.calculateBookingHours(store);
  }

  calculateBookingHours(store: Store) {
    let timeIntervals = 0;
    let hourDiference = moment.utc(moment(store.closes, "hh:mm").diff(moment(store.open, "hh:mm"))).format("HH:mm");
    let hourDiferenceSplitted = hourDiference.split(":");
    let myHash = {};
    if (hourDiferenceSplitted[1] == "30") {
      timeIntervals++;
    }
    timeIntervals = timeIntervals + Number(hourDiferenceSplitted[0]) * 2;

    let tablesCapacity = [];
    store.tables.forEach((value, key) => {
      let foundedElements = tablesCapacity.find(e => e.tableCapacity === store.tables[key].capacity);
      if (foundedElements != undefined) {
        foundedElements.quantity++;
        let newArray = tablesCapacity.filter(e => e.quantity === store.tables[key].capacity);
        newArray.push(foundedElements);
        tablesCapacity = newArray;
      }
      else {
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
    let a = 0.5 - c((lat2 - lat1) * p) / 2 +
      c(lat1 * p) * c(lat2 * p) *
      (1 - c((lon2 - lon1) * p)) / 2;

    return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
  }

  financial(x) {
    return Number.parseFloat(x).toFixed(2);
  }

  orderByName() {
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

  orderByDistance() {
    this.storesInList.sort(function(a, b) {
      return a.distanceFromUser - b.distanceFromUser;
    });
  }


  orderByScore() {
    this.storesInList.sort(function(a, b) {
      return b.rating - a.rating;
    });
  }

  orderByPrice() {
    this.storesInList.sort(function(a, b) {
      return a.costPerPerson - b.costPerPerson;
    });
  }

  triggerInput(ev: any) {
    // Reset items back to all of the items
    //this.initializeItems(this.staticStoreProvider,this.staticCategoryProvider);
    // set val to the value of the searchbar
    let val = ev.target.value;
    this.searchTerm = val;
    this.resetFilters();
  }

  searchByWord() {
    if (this.searchTerm && this.searchTerm.trim() != '') {
      // this.storesInList =  this.storesInList.filter((store) => {
      //   return (store.name.toLowerCase().indexOf(this.searchTerm.toLowerCase()) > -1  ) ;
      // });
      this.storeContainsFood(this.searchTerm);
    }
  }

  storeContainsFood(searchTerm) {
    let aux = this.itemList.filter((it) => {
      return (it.name.toLowerCase().normalize('NFD')
        .replace(/[\u0300-\u036f]/g, "") //Para buscar tildes
        .toLowerCase()
        .indexOf(searchTerm.toLowerCase()) > -1) || (it.category.toLowerCase().normalize('NFD')
          .replace(/[\u0300-\u036f]/g, "") //Para buscar tildes
          .toLowerCase()
          .indexOf(searchTerm.toLowerCase()) > -1) || (it.description.toLowerCase().normalize('NFD')
            .replace(/[\u0300-\u036f]/g, "") //Para buscar tildes
            .toLowerCase()
            .indexOf(searchTerm.toLowerCase()) > -1);
    });
    this.storesInList = this.storesInList.filter((store) => {
      let ret
      for (let au of aux) {
        ret = ret || (au.storeId == store.id);
      }
      return ret || (store.name.toLowerCase().normalize('NFD')
        .replace(/[\u0300-\u036f]/g, "") //Para buscar tildes
        .toLowerCase()
        .indexOf(this.searchTerm.toLowerCase()) > -1)
    });

  }

  onCancelSearch(ev: any) {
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
      this.initializeItems(undefined);
    });
    setTimeout(() => {
      refresher.complete();
    }, 500);
  }

  bookmark(store) {
    if (store.isFav) {
      //remove
      let newFav = this.user.favorites.filter(e => e !== store.id);
      this.user.favorites = newFav;
    }
    else {
      //add
      this.user.favorites.push(store.id);
    }
    store.isFav = !store.isFav;
    this.userProvider.update(this.user);
  }

  restauratsMap() {
    this.nav.push(MapPage, { stores: this.stores });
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


  orderByCloser() {
    this.ClosefilterButtonColor = "#ffffff";
    this.ClosefilterButtonTextColor = "#ffa07a";
    this.orderByDistance();
  }

  orderByRating() {
    this.StarfilterButtonColor = "#ffffff";
    this.StarfilterButtonTextColor = "#ffa07a";
    this.storesInList.sort(function(a, b) {
      return b.rating - a.rating;
    });

  }

  onlyOpen(time) {
      this.OpenfilterButtonColor = "#ffffff";
      this.OpenfilterButtonTextColor = "#ffa07a";
      this.storesInList = this.storesInList.filter((store) => {
        return (this.getIfOpen(store, time));
      });
  }

  getIfOpen(store, time) {
    if (store.open24Hours) {
      return this.commonCodeProvider.storeIsOpen(store.open, store.closes, store, time);
    } else {
      let canIopen = this.commonCodeProvider.checkifCurrentTimeIsBeforeRestaurantMarginTime(store, time);
      // let firstShift = this.storeIsOpen(store.open, store.closes, store, time);
      if (store.secondShift) {
        return canIopen && (this.storeIsOpen(store.open, store.closes, store, time) || this.storeIsOpen(store.secondOpen, store.secondCloses, store, time));
      } else {
        return canIopen && this.storeIsOpen(store.open, store.closes, store, time);
      }
    }
  }

  onlyAvailable() {
    this.generalProvider.getServerTime().then(time => {
      this.AvailablefilterButtonColor = "#ffffff";
      this.AvailablefilterButtonTextColor = "#ffa07a";
      this.storesInList = this.storesInList.filter((store) => {
        return (store.hasAvailability && this.getIfOpen(store, time));
      });
    });
  }

  onlyTakeAway() {
    this.TAfilterButtonColor = "#ffffff";
    this.TAfilterButtonTextColor = "#ffa07a";
    this.storesInList = this.storesInList.filter((store) => {
      return (store.isTakeAway);
    });
  }

  OrderByCeliac() {
    this.celiacfilterButtonColor = "#ffffff";
    this.celiacfilterButtonTextColor = "#ffa07a";
    this.storesInList = this.storesInList.filter((store) => {
      return (store.isCeliac);
    });
  }

  OrderByHypertense() {
    this.hypertensefilterButtonColor = "#ffffff";
    this.hypertensefilterButtonTextColor = "#ffa07a";
    this.storesInList = this.storesInList.filter((store) => {
      return (store.isHyperTense);
    });
  }

  OrderByPromotion() {
    this.promotionfilterButtonColor = "#ffffff";
    this.promotionfilterButtonTextColor = "#ffa07a";
    this.storesInList = this.storesInList.filter((store) => {
      if (store.hasActivePromotions) {
        for (let i = 0; i < store.promotions.length; i++) {
          if (moment(store.promotions[i].dateFrom.i).isSameOrAfter(moment(moment.now())) && moment(moment.now()).isSameOrBefore(moment(store.promotions[i].dateTo.i))) {
            return store.promotions[i];
          }
        }
      }
    });
  }

  filterByPriceRange() {
    this.storesInList = this.storesInList.filter((store) => {
      return store.costPerPerson <= this.priceRange.upper && store.costPerPerson >= this.priceRange.lower;
    });
  }

  OrderByDiabetic() {
    this.diabeticfilterButtonColor = "#ffffff";
    this.diabeticfilterButtonTextColor = "#ffa07a";
    this.storesInList = this.storesInList.filter((store) => {
      return (store.isDiabetic);
    });
  }

  searchOnFilter() {
    if (this.searchTerm && this.searchTerm.trim() != '') {
      this.storesInList = this.storesInList.filter((store) => {
        return (store.name.toLowerCase().indexOf(this.searchTerm.toLowerCase()) > -1);
      });
    }
  }

  evaluateFilters(filter) {
    this.setCurrentFilter(filter);
    this.resetFilters();
  }

  resetFilters() {
    this.generalProvider.getServerTime().then(time => {
    this.filterCount = 0;
    this.resetChipFilters();
    this.orderByDistance();
    this.applyFilters(time);
    this.searchByWord();
    this.noStoresInList = this.storesInList == undefined || this.storesInList.length == 0;
    });
  }

  deleteAllFilters() {
    this.categoriesFiltered = [];
    this.filterCategories = false;
    this.filterSingleCategory = false;
    this.filterPriceRange = false;
    this.filterOpen = false;
    this.filterClose = false;
    this.filterStar = false;
    this.filterAvailable = false;
    this.filterCeliac = false;
    this.filterDiabetic = false;
    this.filterHyper = false;
    this.favoritesFilter = false;
    this.filterName = false;
    this.filterPromotion = false;
    this.filterPrice = false;
    this.priceRange = {
      upper: 2500,
      lower: 100
    }
    this.resetFilters();
  }


  setCurrentFilter(filter) {
    switch (filter) {
      case "fav": {
        this.favoritesFilter = !this.favoritesFilter;
        break;
      }
      case "name": {
        this.filterName = !this.filterName;
        this.filterStar = false;
        this.filterClose = false;
        this.filterPrice = false;
        break;
      }
      case "price": {
        this.filterPrice = !this.filterPrice;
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
      case "promotion": {
        this.filterPromotion = !this.filterPromotion;
      }
    }
  }

  applyFilters(time) {
    
    if(this.testingEnvironment){
      this.storesInList = this.stores.filter(s => !s.isBlocked && !s.isEditing && s.inProduction && s.testingResto);
    }else{
      this.storesInList = this.stores.filter(s => !s.isBlocked && !s.isEditing && s.inProduction && !s.testingResto);
    }
    this.applyViewToRestosList(time);
    this.isFiltered();
    if (this.filterSingleCategory) {
      this.filterBySingleCat();
      this.filterCount++;
    }
    if (this.filterCategories) {
      this.filterBySelectedCategories();
      this.filterCount += this.categoriesFiltered.length;
    }
    if (this.filterPriceRange) {
      this.filterByPriceRange();
      this.filterCount++;
    }
    if (this.filterAvailable) {
      this.onlyAvailable();
      this.filterCount++;
    }
    if (this.filterName) {
      this.orderByName();
      this.filterCount++;
    }
    if (this.filterPrice) {
      this.orderByPrice();
      this.filterCount++;
    }
    if (this.favoritesFilter) {
      this.filterByFav();
      this.filterCount++;
    }
    if (this.filterCeliac) {
      this.OrderByCeliac();
      this.filterCount++;
    }
    if (this.filterClose) {
      this.orderByCloser();
      this.filterCount++;
    }
    if (this.filterDiabetic) {
      this.OrderByDiabetic();
      this.filterCount++;
    }
    if (this.filterHyper) {
      this.OrderByHypertense();
      this.filterCount++;
    }
    if (this.filterOpen) {
      this.onlyOpen(time);
      this.filterCount++;
    }
    if (this.filterStar) {
      this.orderByRating();
      this.filterCount++;
    }
    if (this.filterPromotion) {
      this.OrderByPromotion();
      this.filterCount++;
    }
    this.noStoresInList = this.storesInList == undefined || this.storesInList.length == 0;
  }



  resetChipFilters() {

    this.ClosefilterButtonColor = '#ffa07a';
    this.ClosefilterButtonTextColor = '#ffffff';
    this.StarfilterButtonColor = '#ffa07a';
    this.StarfilterButtonTextColor = '#ffffff';
    this.TAfilterButtonColor = '#ffa07a';
    this.TAfilterButtonTextColor = '#ffffff';
    this.celiacfilterButtonColor = '#ffa07a';
    this.celiacfilterButtonTextColor = '#ffffff';
    this.diabeticfilterButtonColor = '#ffa07a';
    this.diabeticfilterButtonTextColor = '#ffffff';
    this.hypertensefilterButtonColor = '#ffa07a';
    this.hypertensefilterButtonTextColor = '#ffffff';
    this.restaurantfilterButtonColor = '#ffa07a';
    this.restaurantfilterButtonTextColor = '#ffffff';
    this.OpenfilterButtonColor = "#ffa07a";
    this.OpenfilterButtonTextColor = "#ffffff";
    this.AvailablefilterButtonColor = "#ffa07a";
    this.AvailablefilterButtonTextColor = "#ffffff";
    this.promotionfilterButtonColor = "#ffa07a";
    this.promotionfilterButtonTextColor = "#ffffff";

  }

  scanCode() {
    this.events.subscribe('foundTableToOpenQR', (table) => {
      if (table && table != null) {
        this.tableOpeningFamily = this.tableProvider.getCurrentTableOpeningFamily();
        if (this.tableOpeningFamily) {r
          this.tableOpeningFamily.id = this.tableProvider.getCurrentFamilyOpenedId();
          this.tableProvider.updateCurrentFamily(this.tableOpeningFamily.id);
        }
        if (table.isBusy && this.tableOpeningFamily == null) {
          Swal({
            type: 'warning',
            title: 'Mesa Abierta',
            text: 'Si quieres unirte a la misma, pidele a la persona que la abrió que comparta la mesa',
            showConfirmButton: true,
          });
        }else{
          this.openTable(table);
        }
      } else {
        Swal({
          type: 'warning',
          title: 'Código Inválido',
          text: 'Vuelve a intentarlo o espera unos segundos.',
          showConfirmButton: true,
        });
        this.platform.registerBackButtonAction(() =>{
          this.nav.setRoot(LandingPage);
        });
      }
      this.clickedScanCode = false;
      this.clickedInputCode = false;
      this.events.unsubscribe('foundTableToOpenQR');
    });
    Swal({
      title: 'Unirme a una mesa',
      text: 'Escanea el codigo QR o ingresa el código debajo.',
      html: 'Escanea el codigo QR o ingresa el código debajo '+
      '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Ingresar código' + '</button>' +
      '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Escanear QR' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        this.platform.registerBackButtonAction(() =>{
          Swal.close(() =>{
            this.platform.registerBackButtonAction(() =>{
              this.nav.pop();
            })
          })
        })
        let btn = document.getElementById("btnGiveOptionsOk");
        btn.addEventListener("click", (e:Event) => {
          if(!this.clickedScanCode){
            this.clickedScanCode = true;
          }
            let modal = this.modalCtrl.create(ModalqrPage);
            modal.onDidDismiss((data: any) =>{
              this.barcodeData = data.barcodeData;
              console.log('text', this.barcodeData.text);
              if(this.barcodeData.text){
                this.tableProvider.getTableByQRCode(this.barcodeData.text);
              }
              if(this.barcodeData.text == ""){
                this.platform.registerBackButtonAction(() =>{
                  this.nav.setRoot(LandingPage);
                });
              }
            });
            modal.present();
          Swal.close();
        });
        let btn2 = document.getElementById("btnGiveOptionsCancel");
        btn2.addEventListener("click", (e:Event) => {
          Swal.close();
          this.platform.registerBackButtonAction(() =>{
            alert.dismiss();
          })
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
          alert.present().then(() => {
            setTimeout(() => {
              const firstInput: any = document.querySelector('ion-alert input');
              firstInput.focus();
            }, 200)
            return;
          });;
          alert.onDidDismiss(() =>{
            this.platform.registerBackButtonAction(() =>{
                this.nav.pop();
            })
          })
        });
  }
  getCurrentOrder2() {
    this.orderProvider.getCurrentTA(this.userProvider.getUid()).subscribe(snapshot => {
      this.currentTA = snapshot;
      this.getTimeinHours();
    });
  }

  getTimeinHours() {
    this.arrayTakeAway = [];
    this.generalProvider.getServerTime().then(time => {
      for (var i = 0; i < this.currentTA.length; i++) {
        let now = moment(time, 'YYYY-MM-DD HH:mm');
        this.daynow = now.format('YYYY-MM-DD');
        this.tanow = moment(this.currentTA[i].madeAt).format('YYYY-MM-DD');
        let dayhours = moment(now.format('hh:mm'));
        let rethour = moment(this.currentTA[i].takeAwayHour, 'hh:mm').format('hh:mm');
        let tahourretdf = moment.duration(moment(rethour, 'hh:mm').diff(moment(dayhours, 'hh:mm'))).asMinutes();
        var timeTA = moment(this.currentTA[i].orderDate);
        var duration = moment.duration(timeTA.diff(now));
        var hours = duration.asHours();
        if (this.currentTA[i].status != "servido") {
          if (this.daynow == this.tanow && hours > -12) {
            this.arrayTakeAway.push(this.currentTA[i]);
            this.arrayTakeAway.sort(function(a, b) {
              if (a.takeAwayHour > b.takeAwayHour) {
                return 1;
              }
              if (a.takeAwayHour < b.takeAwayHour) {
                return -1;
              }
              return 0;
            })
          }

        }
        if (this.currentTA[i].status == "servido") {
          console.log('dif', tahourretdf);
          if (this.daynow == this.tanow && hours > -3) {
            this.arrayTakeAway.push(this.currentTA[i]);
          }
        }
        if (this.currentTA[i].status == "servido" || this.currentTA[i].status == "aceptado") {
          if (tahourretdf < 15 && tahourretdf > 0 && this.daynow == this.tanow) {
            Swal({
              title: 'Tiene un TakeAway cercano',
              html: 'Usted tiene un TakeAway cercano para retirar a la hora: ' + this.currentTA[i].takeAwayHour + 'en el restaurant: ' + this.currentTA[i].store.name + '.',
              showConfirmButton: true,
              showCancelButton: false,
            });
          }
        }
      }
    });
  }
  viewOrder(order) {
    let modal = this.modalCtrl.create(ModalOrderPage, { order: order }, { cssClass: 'orderModal' });
    modal.present();
  }

  addOrderBook(book) {
    let subs = this.storeProvider.get(book.store.id).subscribe(store => {
      subs.unsubscribe();
      this.nav.push(CategoriesPage, { store: store, isTakeAway: true, isBooking: true, bookingRef: book.id });
    })

  }

}
