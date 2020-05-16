import { NewCategory } from '../../models/newCategory';
import { Component } from '@angular/core';
import { NavController, ModalController, AlertController, MenuController, Platform } from 'ionic-angular';
import { FilterByCategoryPage } from "../filterByCategory/filterByCategory";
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
import { Store } from "../../models/store";
import { TableOpening } from "../../models/tableOpening";
import { Geolocation } from '@ionic-native/geolocation';
import moment from 'moment';
import { Events } from 'ionic-angular';
import { Table } from '../../models/table';
import Swal from 'sweetalert2'
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { FiltersPage } from '../filters/filters';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { OrderProvider } from '../../providers/order/order';
import { Order } from '../../models/order';
import { ModalOrderPage } from '../modal-order/modal-order';
import { ItemProvider } from '../../providers/item/item';
import { BookingProvider } from '../../providers/booking/booking';
import { ModalqrPage } from '../modalqr/modalqr';
import { LandingPage } from '../landing/landing';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { ModalbookorderPage } from '../modalbookorder/modalbookorder';
import { Bookings } from '../../models/bookings';
import { Item } from '../../models/item';
import { CategoryStore } from '../../models/categoryStore';
import { Subscription } from 'rxjs';
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { ModalJoinTablePage } from '../modalJoinTable/modalJoinTable';
import { CartProvider } from '../../providers/cart/cart';
import { NOT_SHOW_STORE_BEYOND } from "../../providers/constants";
import { HomeSelectorPage } from '../homeSelector/homeSelector';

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
  userBookings: Array<Bookings>;


  //lisf of filters applied
  isOpenFilter: boolean = false;
  hasAvailabilityFilter: boolean = false;
  orderFilter: string = "Nombre";
  filterFavorites: boolean = false;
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

  servicesFilters: string[];
  moodFilters: string[];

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
  viewTypes = ViewTypes;
  pageTitle: string;
  searchPlaceholder: string;
  categoriesFiltered: Array<NewCategory>;
  arrayTakeAway: any;
  navigation: number = 0;
  arrayBookings: any;

  filters = [
    {
      id: 'sn7X0Q96ylTtErwQvf08',
      img: 'assets/img/pizza_img.svg',
      // img: 'assets/img/categories/Originals/pizza.jpeg',
      title: 'pizza'
    },
    {
      id: 'Two0skoQf9YVAKyKRlKI',
      img: 'assets/img/sushi_img.svg',
      // img: 'assets/img/categories/Originals/sushi.jpg',
      title: 'sushi'
    },
    {
      id: 'auqDzzZ15jLwsrDgC3Mt',
      img: 'assets/img/drink_img.svg',
      // img: 'assets/img/categories/Originals/drink.jpg',
      title: 'bebida'
    }
  ];
  selectedFilters: Array<boolean> = [];

  storesSubscription: Subscription;
  loaderDelay: boolean = false;


  constructor(
    public nav: NavController, public storeProvider: StoreProvider, public categoryProvider: CategoryProvider,
    public modalCtrl: ModalController, public userProvider: UserProvider, public tableProvider: TableProvider,
    public events: Events, private geolocation: Geolocation, public loadingProvider: LoadingProvider, public menuCtrl: MenuController,
    public alertCtrl: AlertController, public commonCodeProvider: CommonCodeProvider, public orderProvider: OrderProvider,
    public itemProvider: ItemProvider, public bookingProvider: BookingProvider, private generalProvider: GeneralProvider,
    public settingsProvider: SettingsProvider, public platform: Platform, public navCtrl: NavController, private swalProvider: SwalProvider,
    public cartProvider: CartProvider
  ) {
    this.showLoader();
    this.loaderDelay = false;
    platform.registerBackButtonAction(() => {
      nav.pop();
    });
    events.subscribe('menu:closed', () => {
      platform.registerBackButtonAction(() => {
        this.navCtrl.pop();
      });
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
    events.subscribe('menu:opened', () => {
      platform.registerBackButtonAction(() => {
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
    this.getCurrentOrder();

    this.storesSubscription = this.storeProvider.storesSubject.subscribe((stores: Store[]) => {
      this.stores = stores;
      this.initStores();
      this.hideLoader();
    });

    this.events.subscribe("userUpdated", () => {
      this.user = userProvider.getCurrentUser();
      this.initStores();
      this.hideLoader();
    });
    this.initButtonFilters();
  }

  showLoader() {
    this.loadingProvider.present('Cargando restaurantes...');
  }
  hideLoader() {
    this.loadingProvider.dismiss();
  }
  showOpenLoader() {
    this.loadingProvider.present('Procesando código...');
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

  initButtonFilters() {
    this.filters.forEach(filter => {
      this.selectedFilters[filter.id] = false;
    });
  }
  activateFilter(id: string) {
    this.initButtonFilters();
    this.selectedFilters[id] = true;
  }

  ionViewWillEnter() {
    this.bookingProvider.allCreatedBookingsFromUser(this.userProvider.getUid()).then((books) => {
      let aux: any = books;
      this.userBookings = aux;
      if (this.userBookings) {
        this.userBookings = this.userBookings.filter(book => {
          return !book.stayConfirmed && !book.bookingDisabled && book.bookingState != "eliminada" && book.bookingState != "caducada" && book.bookingState != "cancelada" && !book.stayConfirmed && !book.tableOpened
        });
      }
    });
    this.initFavoriteFilter();
    this.setDelay();
  }

  ionViewDidEnter() {    
    this.menuCtrl.enable(true);
    let menu = this.menuCtrl.get('myMenu')
    menu.swipeEnable(true);
  }

  // fix temporal: clicks desactivados en iOS por unos segundos al entrar por nav.pop()
  setDelay() {
    if (this.platform.is('ios') && this.loaderDelay) {
      this.showLoader();
      setTimeout(() => this.hideLoader(), 1750);
    }
    this.loaderDelay = true;
  }
  
  openTable(table:Table, time) {
    let subs = this.storeProvider.get(table.storeId).subscribe(store => {
      subs.unsubscribe();
      if (this.getIfOpen(store)) {
        store.distanceFromUser = this.distance(this.user.lat, this.user.long, store.lat, store.long);
        if (store.distanceFromUser <= NOT_SHOW_STORE_BEYOND) {
          let now = moment(time, 'YYYY-MM-DD HH:mm');
          let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
          let tableOpening = new TableOpening();
          tableOpening.userId = this.tableProvider.getUserId();
          tableOpening.storeId = store.id;
          tableOpening.bookingId = '';
          tableOpening.tableNumber = table.numberId;
          tableOpening.tableCapacity = table.capacity;
          if (this.tableOpeningFamily != null) {
            tableOpening.tableNumber = this.tableOpeningFamily.tableNumberId;
            tableOpening.tableCapacity = this.tableOpeningFamily.tableCapacity;
          }
          tableOpening.userName = this.user.name;
          tableOpening.closed = false;
          tableOpening.openedAt = createdAt;
          tableOpening.orders = [];
          tableOpening.totalToPay = 0;
          this.generalProvider.getServerTime().then(time => {
            this.generalProvider.getServerIncremental().then(incremental => {
              this.tableProvider.registerTableOpeningAndFamily(tableOpening, store, time, incremental, table, this.tableOpeningFamily).then(suc => {
                this.hideLoader();
              }, () => {
                this.hideLoader();
                this.swalProvider.showInfo('no se ha podido abrir la mesa', 'error');
              })
            });
          });
        } else if (store.distanceFromUser >= NOT_SHOW_STORE_BEYOND) {
          this.hideLoader();
          this.swalProvider.showInfo('para abrir una mesa debe encontrarse dentro del restaurante.', 'error');
        }
      } else {
        this.hideLoader();
        this.swalProvider.showInfo('el restaurante está cerrado o por cerrar.', 'error');
      }
    });
  }

  viewRestaurant(store) {
    this.nav.push(CategoriesPage, { store: store, isTakeAway: false });
  }

  seeDetails(store) {
    this.showLoader();
    this.generalProvider.getServerTime().then(() => {
      if (this.getIfOpen(store) || this.navigation != 1) {
        if (this.navigation == 2 && this.cartProvider.calculateItemsCount() > 0 && this.cartProvider.get().stores[0].id != store.id) {
          this.swalProvider.showClearCartEnter();
          let btn = document.getElementById("btnTakeAwayEnterConfirm");
          btn.addEventListener("click", () => {
            Swal.close();
            this.cartProvider.emptyCart();
            this.nav.push(AboutPage, { store: store, user: this.user });
          });
          let btn2 = document.getElementById("btnTakeAwayEnterDismiss");
          btn2.addEventListener("click", () => {
            Swal.close();
          });
        } else {
          this.nav.push(AboutPage, { store: store, user: this.user });
        }
      } else if (this.navigation == 1) {
        this.swalProvider.showInfo('el restaurante acaba de cerrar', 'error');
      }
      this.hideLoader();
    }).catch(() => {
      this.swalProvider.showInfo('hubo un problema, vuelva a intentarlo', 'error');
      this.hideLoader();
    });
  }

  goToMap() {
    this.nav.push(MapPage);
  }

  filterByFav() {
    if (this.filterFavorites) {
      this.storesInList = this.storesInList.filter((store) => {
        if(!this.user || !this.user.favorites || this.user.favorites.length == 0) return false;
        return this.user.favorites.includes(store.id);
      });
    }
  }

  async showCategoriesFilters() {
    this.filterSingleCategory = false;
    let filterModal = this.modalCtrl.create(FilterByCategoryPage,
      { filter: this.filtered, categoriesFiltered: this.categoriesFiltered });

    filterModal.onDidDismiss(categories => {
      this.setDelay();
      this.platform.registerBackButtonAction(()=>{
        this.nav.pop();
      })
      this.categoriesFiltered = categories;
      this.filterSingleCategory = false;
      this.filtered = "";
      this.applyFilters();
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
            const categoryInStore: CategoryStore = store.categoryStore[i];
            if (
              (!categoryInStore.customCategory && categoryInStore.categoryId === category.id)
              || (categoryInStore.customCategory && this.searchInCategoryFiltersById(category.id, categoryInStore))
            ) {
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
    this.activateFilter(data);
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
        return (store.categoryStore.find((cat: CategoryStore) =>
          (!cat.customCategory && cat.categoryId === this.filtered)
          || (cat.customCategory && this.searchInCategoryFiltersById(this.filtered, cat))
        ));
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
    if (this.navigation != 2) {
      newStoreArray = this.storesInList.filter(e => e.isResto);
    }
    else {
      newStoreArray = this.storesInList.filter(e => !e.isResto && e.isTakeAway);
    }
    return newStoreArray;
  }

  showStoresByCategories() {
    this.nav.push(FilterByCategoryPage);
  }

  showFilters() {
    let filterModal = this.modalCtrl.create(FiltersPage, {
      hasAvailabilityFilter: this.filterAvailable,
      isOpenFilter: this.filterOpen,
      favoritesFilter: this.filterFavorites,
    });
    filterModal.onDidDismiss(data => {
      this.setDelay();
      if (data != null) {
        if (data != "dismiss") {
          this.filterPriceRange = data.price;
          this.priceRange = data.priceRange;
          this.filterFavorites = data.favorite
          this.filterHyper = data.hyper;
          this.filterDiabetic = data.diabetic;
          this.filterCeliac = data.celiac;
          this.servicesFilters = data.services;
          this.moodFilters = data.moods;
          if (data.sort && data.sort != '') {
            this.setCurrentFilter(data.sort);
          }
        }
      }
      this.applyFilters();
    });
    filterModal.present();
  }

  initStores() {
    this.storesInList = this.stores;
    this.categoriesFiltered = new Array<NewCategory>();
    this.itemProvider.all(this.itemList).then(items => {
      this.itemList = items;
    });
    this.loadClosedOpenStatusForRestos();
    this.setStoreUserData();
    this.applyFilters();
  }

  checkEmptyList() {
    this.noStoresInList = this.storesInList == undefined || this.storesInList.length == 0;
  }

  setStoreUserData() {
    this.stores.forEach((value, key) => {
      // TODO limit by 6 cats
      this.loadValuesForStore(this.stores[key]);

      if (this.user.favorites && this.user.favorites.length > 0) {
        this.stores[key].isFav = this.user.favorites.includes(value.id);
      }
    });
  }

  userInBlacklist(storeId: String) {
    if (this.user.blacklistedInStores) { return this.user.blacklistedInStores.indexOf(storeId) !== -1; }
    return false;
  }

  applyViewToRestosList() {
    switch (this.userProvider.getNavigation()) {
      case ViewTypes.BOOKING: {
        this.pageTitle = "¿Dónde querés reservar mesa?";
        this.searchPlaceholder = "chivito, mandala, bar, celíacos";
        this.storesInList = this.storesInList.filter((store) => {
          return (store.isResto && !store.disableBookings && !this.userInBlacklist(store.id) && store.categoryStore && store.categoryStore.length > 0);
        });
        break;
      }
      case ViewTypes.EAT_IN_RESTAURANT: {
        this.pageTitle = "Busca tu restaurante";
        this.searchPlaceholder = "escribe el nombre del restaurante";
        this.storesInList = this.storesInList.filter((store) => {
          return (store.isResto && store.distanceFromUser <= NOT_SHOW_STORE_BEYOND && this.getIfOpen(store) && store.categoryStore && store.categoryStore.length>0 && store.tables && store.tables.length>0);
        });
        break;
      }
      case ViewTypes.TAKE_AWAY: {
        this.pageTitle = "Busca tu comida o tu restaurante";
        this.searchPlaceholder = "chivito, mandala, bar, celíacos";
        this.storesInList = this.storesInList.filter((store) => {
          return (store.isTakeAway && store.daysSchedule[moment().day()].open && store.categoryStore && store.categoryStore.length > 0);
        });
        break;
      }
    }
    this.checkEmptyList();
  }

  loadClosedOpenStatusForRestos() {
    for (let store of this.storesInList) {
      store.canIopen = this.getIfOpen(store);
    }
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
    //this.initStores(this.staticStoreProvider,this.staticCategoryProvider);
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
      this.filterBySearchTerm(this.searchTerm);
    }
  }

  filterBySearchTerm(searchTerm: String) {
    let aux = this.itemList.filter((item: Item) => {
      // fix para items viejos con category como Object en vez de String
      let category;
      let auxOldItem: any = item;
      if (typeof (item.category) === 'string') {
        category = item.category;
      } else if (auxOldItem.category.name) {
        category = auxOldItem.category.name;
      }

      return this.compareSearchStrings(item.name, searchTerm)
        || this.compareSearchStrings(category, searchTerm)
        || this.compareSearchStrings(item.description, searchTerm)
        || (item.customCategory && this.searchInCategoryFilters(item, searchTerm));
    });
    this.storesInList = this.storesInList.filter((store) => {
      let ret
      for (let au of aux) {
        ret = ret || (au.storeId == store.id);
      }
      return ret || this.compareSearchStrings(store.name, searchTerm);
    });
  }

  searchInCategoryFilters(item: Item, searchTerm: String) {
    for (let catFilter of item.categoryFilters) {
      if (this.compareSearchStrings(catFilter.name, searchTerm)) { return true; }
    }
    return false;
  }

  searchInCategoryFiltersById(categoryId: String, category: CategoryStore) {
    for (let systemCategory of category.systemCategories) {
      if (systemCategory.id === categoryId) { return true; }
    }
    return false;
  }

  compareSearchStrings(compareTo: String, searchTerm: String) {
    if (searchTerm && compareTo &&
      compareTo.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, "") //Para buscar tildes
        .toLowerCase()
        .indexOf(searchTerm.toLowerCase()) > -1
    ) { return true; }
    return false;
  }

  onCancelSearch(ev: any) {
    this.searchTerm = "";
    this.resetFilters();
  }

  doRefresh(refresher) {
    this.geolocation.getCurrentPosition().then((resp) => {
      this.user.lat = resp.coords.latitude;
      this.user.long = resp.coords.longitude;
      this.initStores();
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
      if (a.rating > b.rating) { return -1 }
      if (a.rating < b.rating) { return 1 }
      return 0;
    });

  }

  onlyOpen() {
    this.OpenfilterButtonColor = "#ffffff";
    this.OpenfilterButtonTextColor = "#ffa07a";
    this.storesInList = this.storesInList.filter((store) => {
      return (this.getIfOpen(store));
    });
  }

  getIfOpen(store) {
    let time = this.generalProvider.getCalculatedTime();
    return this.commonCodeProvider.storeIsOpen(store, time).status != false;
  }

  onlyAvailable() {
    this.AvailablefilterButtonColor = "#ffffff";
    this.AvailablefilterButtonTextColor = "#ffa07a";
    this.storesInList = this.storesInList.filter((store) => {
      return this.getIfOpen(store);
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
    this.filterCount = 0;
    this.resetChipFilters();
    this.orderByDistance();
    this.applyFilters();
    this.searchByWord();
    this.checkEmptyList();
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
    this.filterFavorites = false;
    this.filterName = false;
    this.filterPromotion = false;
    this.filterPrice = false;
    this.priceRange = {
      upper: 2500,
      lower: 100
    }
    this.servicesFilters = [];
    this.moodFilters = [];
    this.resetFilters();
    this.initButtonFilters();
  }


  setCurrentFilter(filter) {
    switch (filter) {
      case "fav": {
        this.filterFavorites = !this.filterFavorites;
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

  applyFilters() {    
    this.filterCount = 0;
    this.storesInList = this.stores.filter(s => !s.isBlocked && !s.isEditing && s.inProduction);
    this.applyViewToRestosList();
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
    if (this.filterFavorites) {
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
      this.onlyOpen();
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
    if(this.servicesFilters && this.servicesFilters.length > 0){
      this.AppliServicesFilters();
    }
    if(this.moodFilters && this.moodFilters.length > 0){
      this.AppliMoodFilters();
    }
    this.checkEmptyList();
    this.sortStoresByDistance();
  }

  private sortStoresByDistance() {
    this.storesInList = this.storesInList.sort((a, b) => {
      let distanceA = this.distance(this.user.lat, this.user.long, a.lat, a.long);
      let distanceb = this.distance(this.user.lat, this.user.long, b.lat, b.long);
      if (distanceA < distanceb) {
        return -1;
      }
      if (distanceA > distanceb) {
        return 1;
      }
      return 0;
    });
  }

  AppliServicesFilters() {
    this.servicesFilters.forEach(service => {
      this.storesInList = this.storesInList.filter((store) => {
        let ret:boolean = false;
        if(!store.services || store.services.length == 0) return false;
        store.services.forEach(s => {
          if(s == service || s == (" "+service+" ")) ret = true;
        });
        return ret;
      });
    });
    this.filterCount += this.servicesFilters.length;
  }

  AppliMoodFilters() {
    this.moodFilters.forEach(mood => {
      this.storesInList = this.storesInList.filter((store) => {
        let ret:boolean = false;
        if(!store.moodInPlace || store.moodInPlace.length == 0) return false;
        store.moodInPlace.forEach(m => {
          if(m == mood || m == (" "+mood+" ")) ret = true;
        });
        return ret;
      });
    });
    this.filterCount += this.moodFilters.length;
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
        if (this.tableOpeningFamily) {
          this.tableOpeningFamily.id = this.tableProvider.getCurrentFamilyOpenedId();
          this.tableProvider.updateCurrentFamily(this.tableOpeningFamily.id);
        }
        if (table.isBusy && this.tableOpeningFamily == null) {
          this.hideLoader();
          this.swalProvider.showInfo(
            'Mesa Abierta. Si quieres unirte a la misma, pídele a la persona que la abrió que comparta la mesa.',
            'warning'
          );
        } else {
          this.generalProvider.getServerTime().then(time => {
            this.openTable(table, time);
          });
        }
      } else {
        this.hideLoader();
        this.swalProvider.showInfo('Código Inválido. Vuelve a intentarlo o espera unos segundos.', 'error');
        this.platform.registerBackButtonAction(() => {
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
      html: 'Escanea el codigo QR o ingresa el código debajo ' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Ingresar código' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Escanear QR' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    }).then(r => {
      this.platform.registerBackButtonAction(() => {
        this.nav.pop();
      })
    });
    this.platform.registerBackButtonAction(() => {
      Swal.close(() => {
        this.platform.registerBackButtonAction(() => {
          this.nav.pop();
        })
      })
    })
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", (e: Event) => {
      if (!this.clickedScanCode) {
        this.clickedScanCode = true;
      }
      let modal = this.modalCtrl.create(ModalqrPage);
      modal.onDidDismiss((data: any) => {
        this.barcodeData = data.barcodeData;
        if (this.barcodeData.text) {
          this.showOpenLoader();
          this.tableProvider.getTableByQRCode(this.barcodeData.text);
        }
        if (this.barcodeData.text == "") {
          this.platform.registerBackButtonAction(() => {
            this.nav.setRoot(LandingPage);
          });
        }
      });
      modal.present();
      Swal.close();
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
      this.platform.registerBackButtonAction(() => {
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
              if (!this.clickedInputCode) {
                this.showOpenLoader();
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
      alert.onDidDismiss(() => {
        this.platform.registerBackButtonAction(() => {
          this.nav.pop();
        })
      })
    });
  }
  getCurrentOrder() {
    this.orderProvider.getCurrentTA(this.userProvider.getUid()).subscribe(snapshot => {
      this.orderProvider.getCurrentTAList(this.userProvider.getUid()).then(res => {
        let orders: any = res;
        this.currentTA = orders;
        this.getTimeinHours();
      });
    });
  }

  getTimeinHours() {
    this.arrayTakeAway = [];
    let time = this.generalProvider.getCalculatedTime();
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
        if (this.daynow == this.tanow && hours > -3) {
          this.arrayTakeAway.push(this.currentTA[i]);
        }
      }
      if (this.currentTA[i].status == "servido" || this.currentTA[i].status == "aceptado") {
        if (tahourretdf < 15 && tahourretdf > 0 && this.daynow == this.tanow) {
          this.swalProvider.showInfo(
            "Tienes un Take Away para retirar a la hora: " + this.currentTA[i].takeAwayHour +
            "en '" + this.currentTA[i].store.name + "'.",
            'warning'
          );
        }
      }
    }
  }
  viewOrder(order) {
    let modal = this.modalCtrl.create(ModalOrderPage, { order: order }, { cssClass: 'orderModal' });
    modal.present();
  }
  viewBookingOrder(book) {
    let modal = this.modalCtrl.create(ModalbookorderPage, { booking: book }, { cssClass: 'orderModal' });
    modal.present();
  }

  addOrderBook(book) {
    event.stopPropagation();
    let subs = this.storeProvider.get(book.store.id).subscribe(store => {
      subs.unsubscribe();
      this.nav.push(CategoriesPage, { store: store, isTakeAway: true, isBooking: true, bookingRef: book.id });
    })

  }

  joinTable() {
    this.modalCtrl.create(ModalJoinTablePage).present();
  }

  ionViewWillLeave() {
    this.events.unsubscribe("userUpdated");
    this.storesSubscription.unsubscribe();
  }
  
  initFavoriteFilter() {
    if (this.filterFavorites){
      this.filterByFav();
      this.checkEmptyList();
    }
  }
}
