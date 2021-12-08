import { NewCategory } from '../../models/newCategory';
import { Component } from '@angular/core';
import { NavController, ModalController, AlertController, MenuController, Platform, NavParams, Keyboard, ModalCmp, App } from 'ionic-angular';
import { FilterByCategoryPage } from "../filterByCategory/filterByCategory";
import { AboutPage } from "../about/about";
import { CategoriesPage } from "../categories/categories";
import { StoreProvider } from "../../providers/store/store";
import { GuestCityData, UserProvider, ViewTypes } from "../../providers/user/user";
import { TableProvider } from "../../providers/table/table";
import { CategoryProvider } from "../../providers/category/category";
import { CommonCodeProvider } from "../../providers/commonCode/commonCode";
import { MapPage } from '../map/map';
import { User } from "../../models/user";
import { Store } from "../../models/store";
import { TableOpening } from "../../models/tableOpening";
import moment from 'moment';
import { Events } from 'ionic-angular';
import { Table } from '../../models/table';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { FiltersPage } from '../filters/filters';
import { TakeAwayOpening } from '../../models/takeAwayOpening';
import { OrderProvider } from '../../providers/order/order';
import { Order } from '../../models/order';
import { ItemProvider } from '../../providers/item/item';
import { BookingProvider } from '../../providers/booking/booking';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { Item } from '../../models/item';
import { CategoryStore } from '../../models/categoryStore';
import { Subscription } from 'rxjs';
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { ModalJoinTablePage } from '../modalJoinTable/modalJoinTable';
import { CartProvider } from '../../providers/cart/cart';
import { LandingPage } from '../landing/landing';
import { LoginPage } from '../login/login';
import { Geolocation } from '@ionic-native/geolocation';
import { DEFAULT_IMG_PLACEHOLDER, NEW_STORE_LABEL_DAYS, TEST_MENOO_ID, CHRIST_REST_ID, NOT_SHOW_STORE_BEYOND } from "../../providers/constants";
import { Market } from '../../models/market';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { RestoMenu } from '../../models/restoMenu';
import { PreLoadedMenu } from '../../models/preLoadedMenu';
import { OfferCuponProvider } from '../../providers/offerCupon/offerCupon';
import { PromoStoresPage } from '../promoStores/promoStores';
import { Diagnostic } from 'ionic-native';
import { LogEvents, Views } from '../../providers/enums';
import {
    EAT_IN_RESTAURANT,
    SEARCH_PLACEHORDER,
    TAKE_AWAY,
    BOOKINGS,
    OUR_RECOMMENDATIONS,
    QUESTION_EXIT_MARKET,
    TEXT_EXIT_MARKET,
    TO_ACCEPT,
    GO_BACK
} from '../../providers/messages'

@Component({
    selector: 'page-home',
    templateUrl: 'home.html'
})

export class HomePage {
    readonly DEFAULT_IMG_PLACEHOLDER: string = DEFAULT_IMG_PLACEHOLDER;
    readonly RECOMMENDED_QUANTITY: number = 10;
    readonly recommendedOptions = {
        mainTitle: OUR_RECOMMENDATIONS,
        showStore: true,
        showPrice: true,
        showSkeleton: true
    };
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
    currentTA: Array<Order>;
    totalHour: any;
    store: Store;
    storename: any;
    today: string;
    time: any;
    eating: any;
    staturord: any;
    tA: TakeAwayOpening;
    swalInprogress: boolean = false;
    blockBook: boolean;
    storesInList: Store[];
    filteredStoreList: Store[];
    processedStoreList: Store[] = [];
    promoStores: Store[];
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
    itemList: any = [];
    isFifteenDaysOld: boolean;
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
    filterCategories: boolean = false;
    filterSingleCategory: boolean = false;
    filterCount: number = 0;
    filterPriceRange: boolean = false;
    filterDiscounts: boolean = false;
    filterByIMMAutho: boolean;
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
    currentOrderSubscription: Subscription;
    itemsByStore: any;
    pageFirstLoad: boolean = true;
    marketPlace: Market;
    guestCityData: GuestCityData;
    filterApplied: boolean = false;
    filters = [{
        id: 'sn7X0Q96ylTtErwQvf08',
        img: 'assets/img/pizza_img.svg',
        title: 'pizza'
    },
    {
        id: 'Two0skoQf9YVAKyKRlKI',
        img: 'assets/img/sushi_img.svg',
        title: 'sushi'
    },
    {
        id: 'xgf3ohWGBw3bDlGAe78Z',
        img: 'assets/img/drink_img.svg',
        title: 'bebida'
    }
    ];
    selectedFilters: Array<boolean> = [];
    itemsSubscription: Subscription;
    loaderDelay: boolean = false;
    public loader: boolean = false;
    constructor(
        private app: App,
        public nav: NavController,
        public storeProvider: StoreProvider,
        public categoryProvider: CategoryProvider,
        public modalCtrl: ModalController,
        public userProvider: UserProvider,
        public tableProvider: TableProvider,
        public events: Events,
        public loadingProvider: LoadingProvider,
        public menuCtrl: MenuController,
        public alertCtrl: AlertController,
        public commonCodeProvider: CommonCodeProvider,
        public orderProvider: OrderProvider,
        public itemProvider: ItemProvider,
        public bookingProvider: BookingProvider,
        private generalProvider: GeneralProvider,
        public settingsProvider: SettingsProvider,
        public platform: Platform,
        public navCtrl: NavController,
        private swalProvider: SwalProvider,
        public cartProvider: CartProvider,
        public geolocation: Geolocation,
        public navParams: NavParams,
        private analyticsProvider: AnalyticsProvider,
        private keyboard: Keyboard,
        private offerCuponProvider: OfferCuponProvider
    ) {
        this.viewType = this.userProvider.getNavigation();
    }
    applyNavigation() {
        switch (this.userProvider.getNavigation()) {
            case ViewTypes.BOOKING: {
                this.analyticsProvider.trackPage(Views.HOME);
                this.navigation = 0
                break;
            }
            case ViewTypes.EAT_IN_RESTAURANT: {
                this.analyticsProvider.trackPage(Views.RESTAURANT);
                this.navigation = 1
                break;
            }
            case ViewTypes.TAKE_AWAY: {
                this.analyticsProvider.trackPage(Views.TAKE_AWAY);
                this.navigation = 2
                break;
            }
            case ViewTypes.MARKET_PLACE: {
                this.analyticsProvider.trackPage(Views.MARKET);
                this.navigation = 3
                break;
            }
        }
    }
    initButtonFilters() {
        this.filters.forEach(filter => {
            this.selectedFilters[filter.id] = false;
        });
    }
    toggleFilter(id: string) {
        let toggleValue = !this.selectedFilters[id];
        this.initButtonFilters();
        this.selectedFilters[id] = toggleValue;
        return toggleValue;
    }
    closeKeyboard() {
        this.analyticsProvider.logEvent(LogEvents.SEARCH);
        this.keyboard.close();
    }
    async checkLocationPermits(): Promise<boolean> {
        if (this.platform.is('cordova') && (this.platform.is('android') || this.platform.is('ios'))) {
            return Boolean(await Diagnostic.isLocationEnabled() && await Diagnostic.isLocationAuthorized());
        }
        return true;
    }
    async ionViewWillEnter() {
        this.loadingProvider.present();
        this.checkBook();
        this.filterByIMMAutho = await this.settingsProvider.getIMMAuthorization();
        this.loaderDelay = false;
        this.today = moment(moment.now()).format("DD [de] MMM");
        this.marketPlace = this.navParams.get('market');
        if (this.marketPlace) {
            this.pageTitle = this.marketPlace.marketName;
        }
        //I wait until the provider call in scanCode() finishes checking the QR code and then I open a new table    
        this.applyNavigation();
        this.user = this.userProvider.getCurrentUser();
        if (this.user) {
            this.getCurrentOrder();
        } else {
            this.guestCityData = await this.userProvider.getGuestCityData();
            this.itemProvider.init();
        }
        this.storeProvider.storesSubject.take(1).subscribe(async (stores: Store[]) => {
            this.storesInList = stores;
            await this.initStores();
        });
        this.events.subscribe("userUpdated", async () => {
            this.user = this.userProvider.getCurrentUser();
            if (this.user) {
                await this.initStores();
            }
        });
        if (!this.categoriesFiltered) {
            this.categoriesFiltered = new Array<NewCategory>();
        }
        this.initButtonFilters();
        this.platform.registerBackButtonAction(() => {
            if (this.navCtrl.canGoBack()) {
                if (this.navigation == 3) {
                    this.marketBackButtonSwal();
                } else {
                    this.navCtrl.pop();
                }
            } else {
                this.navCtrl.setRoot(LandingPage)
            }
        });
        this.events.subscribe('menu:closed', () => {
            this.platform.registerBackButtonAction(() => {
                if (this.navCtrl.canGoBack()) {
                    if (this.navigation == 3) {
                        this.marketBackButtonSwal();
                    } else {
                        this.navCtrl.pop();
                    }
                } else {
                    this.navCtrl.setRoot(LandingPage)
                }
            });
            let menu = this.menuCtrl.get('myMenu')
            menu.swipeEnable(true);
            this.menuCtrl.enable(true);
        });
        this.events.subscribe('menu:opened', () => {
            this.platform.registerBackButtonAction(() => {
                this.menuCtrl.close();
            });
            let menu = this.menuCtrl.get('myMenu')
            menu.swipeEnable(true);
            this.menuCtrl.enable(true);
        });
    }
    ionViewDidEnter() {
        this.menuCtrl.enable(true);
        let menu = this.menuCtrl.get('myMenu')
        menu.swipeEnable(true);
        this.events.subscribe('recommendedItemClick', item => this.goToRecommendedStore(item));
    }
    async marketBackButtonSwal() {
        const swal = await this.swalProvider.showGeneric({
            title: QUESTION_EXIT_MARKET,
            lines: [TEXT_EXIT_MARKET],
            type: 'question',
            options: {
                'showCancelButton': true,
                'confirmButtonText': TO_ACCEPT,
                'cancelButtonText': GO_BACK
            }
        });
        if (!swal.value) return;
        this.navCtrl.pop();
    }
    isNewStore(store: Store) {
        const now = this.generalProvider.getCalculatedTime().format("YYYY-MM-DD");
        const newStoreDate = moment(store.inProductionAt || store.createdAt, 'YYYY-MM-DD');
        return NEW_STORE_LABEL_DAYS > moment.duration(moment(now, 'YYYY-MM-DD').diff(newStoreDate)).asDays();
    }
    async seeDetails(store) {
        if (this.navigation === 0)
            this.analyticsProvider.logEvent(LogEvents.OPEN_RESTO_LIST_BOOKING);
        if (this.navigation === 1)
            this.analyticsProvider.logEvent(LogEvents.OPEN_LIST_TABLE);
        if (this.navigation === 2)
            this.analyticsProvider.logEvent(LogEvents.OPEN_LIST_TA);
        if (this.navigation === 3)
            this.analyticsProvider.logEvent(LogEvents.OPEN_RESTO_LIST_MARKET);
        if (await this.cartProvider.proceedToStore(store.id, this.navigation === 2)) {
            this.nav.push(AboutPage, {
                store: store,
                user: this.user,
                immediateTA: this.navigation === 3,
                market: this.marketPlace
            });
        }
    }
    goToMap() {
        this.nav.push(MapPage);
    }
    filterByFav() {
        if (this.filterFavorites) {
            this.filteredStoreList = this.filteredStoreList.filter((store) => {
                if (!this.user || !this.user.favorites || this.user.favorites.length == 0) return false;
                return this.user.favorites.includes(store.id);
            });
        }
    }
    async showCategoriesFilters() {
        this.analyticsProvider.logEvent(LogEvents.SEARCH_BY_CAT);
        this.filterSingleCategory = false;
        let filterModal = this.modalCtrl.create(FilterByCategoryPage, {
            filter: this.filtered,
            categoriesFiltered: this.categoriesFiltered
        });
        filterModal.onDidDismiss(categories => {
            this.platform.registerBackButtonAction(() => {
                if (this.navCtrl.canGoBack()) {
                    this.navCtrl.pop();
                } else {
                    this.navCtrl.setRoot(LandingPage)
                }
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
        this.filteredStoreList = this.filteredStoreList.filter(
            //Cambiar esta funcion por los metodos que trae javascript.
            (store) => {
                for (let j = 0; j < this.categoriesFiltered.length; j++) {
                    hasOne = false;
                    const category = this.categoriesFiltered[j];
                    for (let i = 0; i < store.categoryStore.length; i++) {
                        const categoryInStore: CategoryStore = store.categoryStore[i];
                        if (
                            ((!categoryInStore.customCategory && (categoryInStore.id == category.id || categoryInStore.categoryId == category.id)) ||
                                (categoryInStore.customCategory && this.searchInCategoryFiltersById(category.id, categoryInStore))
                            ) && categoryInStore.isActive != false) {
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
        this.filterCategories = false;
        if (this.toggleFilter(data)) {
            this.filterSingleCategory = true;
            this.filtered = data;
            this.filterBySingleCat();
        } else {
            this.categoriesFiltered = [];
            this.filterSingleCategory = false;
            this.filtered = "";
        }
        this.resetFilters(false);
    }
    filterBySingleCat() {
        this.filteredStoreList = this.filteredStoreList.filter((store) => {
            if (store.categoryStore) {
                return (store.categoryStore.find((cat: CategoryStore) =>
                    (!cat.customCategory && cat.categoryId === this.filtered) ||
                    (cat.customCategory && this.searchInCategoryFiltersById(this.filtered, cat))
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
        if (this.navigation != 2 && this.navigation != 3) {
            newStoreArray = this.storesInList.filter(e => e.isResto);
        } else if (this.navigation != 3) {
            newStoreArray = this.storesInList.filter(e => !e.isResto && e.isTakeAway);
        } else {
            newStoreArray = this.storesInList.filter(e => !e.isResto && !e.isTakeAway && e.isMarket);
        }
        return newStoreArray;
    }
    showStoresByCategories() {
        this.nav.push(FilterByCategoryPage);
    }
    showFilters() {
        this.analyticsProvider.logEvent(LogEvents.SHOW_FILTERS);
        let filterModal = this.modalCtrl.create(FiltersPage, {
            hasAvailabilityFilter: this.filterAvailable,
            isOpenFilter: this.filterOpen,
            favoritesFilter: this.filterFavorites,
        });
        filterModal.onDidDismiss(async data => {
            if (data != null && data != "dismiss") {
                this.filterAvailable = data.availability;
                this.filterOpen = data.open;
                this.filterDiscounts = data.discounts;
                this.priceRange = data.priceRange;
                if (this.priceRange.upper != 2500 || this.priceRange.lower != 100)
                    this.filterPriceRange = true;
                this.filterHyper = data.hyper;
                this.filterDiabetic = data.diabetic;
                this.filterCeliac = data.celiac;
                this.servicesFilters = data.services;
                this.moodFilters = data.moods;
                if (data.sort && data.sort != '') {
                    this.setCurrentFilter(data.sort);
                }
            }
            this.applyFilters();
        });
        filterModal.present();
    }
    async showPromos() {
        this.searchTerm = "";
        await this.deleteAllFilters();
        await this.getStoresPromos();
        this.nav.push(PromoStoresPage, {
            navigation: this.navigation,
            user: this.user,
            market: this.marketPlace,
            stores: this.promoStores
        });
    }
    async initStores() {
        this.applyViewToRestosList();
        this.setStoreExtraData();
        await this.checkUserPositionAndApplyView();
        await this.applyFilters();
        await this.getStoresPromos();
        this.loader = true;
        this.loadingProvider.dismiss();
    }
    checkEmptyList() {
        this.noStoresInList = this.processedStoreList == undefined || this.processedStoreList.length == 0;
    }
    setStoreExtraData() {
        return this.storesInList.forEach((value, key) => {
            // TODO limit by 6 cats
            this.loadValuesForStore(this.storesInList[key]);
            if (this.user && this.user.favorites && this.user.favorites.length > 0) {
                this.storesInList[key].isFav = this.user.favorites.includes(value.id);
            }
            this.storesInList[key].canIopen = this.getIfOpen(this.storesInList[key]);
            this.storesInList[key].activeCoupon = this.storeProvider.getActiveCoupon(this.storesInList[key]);
            this.storesInList[key].activeGift = this.storeProvider.hasActiveValidGifts(this.storesInList[key]);
            this.storesInList[key].isNew = this.isNewStore(this.storesInList[key]);
        });
    }
    userInBlacklist(storeId: String) {
        return (this.user && this.user.blacklistedInStores) ? this.user.blacklistedInStores.indexOf(storeId) !== -1 : false;
    }
    async checkUserPositionAndApplyView() {
        if (!this.user || !this.user.locationProvided) return;
        this.user = this.userProvider.getCurrentUser();
        if (this.user) {
            if (!this.user.long || !this.user.lat) {
                await this.userProvider.updateUserPosition();
                this.user = this.userProvider.getCurrentUser();
            }
            this.storeProvider.calculateDistance(this.user.lat, this.user.long);
        } else {
            try {
                let userLocation = await this.geolocation.getCurrentPosition();
                this.storeProvider.calculateDistance(userLocation.coords.latitude, userLocation.coords.longitude);
            } catch (e) {
                this.analyticsProvider.logEvent(LogEvents.ERROR_CALCULATE_DISTANCE);
                this.events.publish('checkLocationEvent');
            }
        }
    }
    applyViewToRestosList() {
        this.storesInList = this.storesInList.filter(s => !s.isBlocked && !s.isEditing && s.inProduction);
        switch (this.userProvider.getNavigation()) {
            case ViewTypes.BOOKING: {
                this.pageTitle = BOOKINGS;
                this.searchPlaceholder = SEARCH_PLACEHORDER;
                this.storesInList = this.storesInList.filter((store) => {
                    return (store.isResto &&
                        !store.disableBookings &&
                        !this.userInBlacklist(store.id) &&
                        store.categoryStore &&
                        store.categoryStore.length > 0)
                });
                break;
            }
            case ViewTypes.EAT_IN_RESTAURANT: {
                this.pageTitle = EAT_IN_RESTAURANT;
                this.searchPlaceholder = SEARCH_PLACEHORDER;
                this.storesInList = this.storesInList.filter((store: any) => {
                    if (this.user) {
                        if (store.locality)
                            return store.isResto && this.user.currentDepartment && this.user.currentDepartment.toLowerCase().includes(store.locality.name.toLowerCase());
                        else if (!store.city.name)
                            return store.isResto && (store.city == this.user.currentCity);
                        else
                            return store.isResto && (store.city.name == this.user.currentCity);
                    } else {
                        if (store.locality)
                            return store.isResto && this.guestCityData.department && this.guestCityData.department.toLowerCase().includes(store.locality.name.toLowerCase());
                        else if (!store.city.name)
                            return store.isResto && (store.city == this.guestCityData.city);
                        else
                            return store.isResto && (store.city.name == this.guestCityData.city);
                    }
                });
                break;
            }
            case ViewTypes.TAKE_AWAY: {
                this.pageTitle = TAKE_AWAY;
                this.searchPlaceholder = SEARCH_PLACEHORDER;
                let genericTaCondition;
                this.storesInList = this.storesInList.filter((store: any) => {
                    genericTaCondition = store.isTakeAway && store.paymentProvider != undefined && store.paymentProvider != null && store.paymentProvider != 0;
                    if (this.user) {
                        if (store.locality)
                            return genericTaCondition && this.user.currentDepartment && this.user.currentDepartment.toLowerCase().includes(store.locality.name.toLowerCase());
                        else if (!store.city.name)
                            return genericTaCondition && (store.city == this.user.currentCity);
                        else
                            return (store.city.name == this.user.currentCity);
                    } else {
                        if (store.locality)
                            return genericTaCondition && this.guestCityData.department && this.guestCityData.department.toLowerCase().includes(store.locality.name.toLowerCase());
                        else if (!store.city.name)
                            return genericTaCondition && (store.city == this.guestCityData.city);
                        else
                            return genericTaCondition && (store.city.name == this.guestCityData.city);
                    }
                });
                break;
            }
            case ViewTypes.MARKET_PLACE: {
                this.pageTitle = this.marketPlace.marketName;
                this.searchPlaceholder = SEARCH_PLACEHORDER;
                this.storesInList = this.storesInList.filter((store) => {
                    return store.isMarket && store.paymentProvider != undefined && store.paymentProvider != null && store.paymentProvider != 0;
                });
                break;
            }
        }
    }
    loadValuesForStore(store) {
        store.costPerPersonSign = this.sign(store.costPerPerson)
        //check photo
        if (store.photo == undefined) {
            store.photo = this.photoUndefined;
        }
    }
    orderByName() {
        // sort by name
        this.filteredStoreList.sort(function (a, b) {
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
        this.events.publish('checkLocationEvent');
        this.filteredStoreList.sort(function (a, b) {
            return a.distanceFromUser - b.distanceFromUser;
        });
    }
    orderByScore() {
        this.filteredStoreList.sort(function (a, b) {
            return b.rating - a.rating;
        });
    }
    orderByPrice() {
        this.filteredStoreList.sort(function (a, b) {
            return a.costPerPerson - b.costPerPerson;
        });
    }
    async triggerInput(ev: any) {
        let val = ev.target.value;
        this.searchTerm = val;
        this.resetFilters(true);
    }
    logFocus() {
        this.analyticsProvider.logEvent(LogEvents.SEARCH);
    }
    searchByWord() {
        if (this.searchTerm && this.searchTerm.trim() != '') {
            this.filteredStoreList = this.filteredStoreList.filter(
                item =>
                    item.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                    item.address.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                    item.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                    this.searchCategoriesByWord(item.categoryStore) ||
                    this.searchSpecialityByWord(item.speciality)
            );
        }
    }
    /**
     * Search categories by word, validate if the item is an array or a string
     * @param services 
     * @returns 
     */
    searchCategoriesByWord(categories: any) {
        if (Array.isArray(categories)) {
            for (let i = 0; i < categories.length; i++) {
                if (categories[i].name.toLowerCase().includes(this.searchTerm.toLowerCase())) {
                    return true;
                }
            }
        } else {
            if (categories.toLowerCase().includes(this.searchTerm.toLowerCase())) {
                return true;
            }
        }
        return false;
    }
    /**
     * Search specility by word, validate if the item is an array or a string
     * @param specialty 
     * @returns 
     */
    searchSpecialityByWord(specialty: any) {
        if (Array.isArray(specialty)) {
            for (let i = 0; i < specialty.length; i++) {
                if (specialty[i].toLowerCase().includes(this.searchTerm.toLowerCase())) {
                    return true;
                }
            }
        } else {
            if (specialty.toLowerCase().includes(this.searchTerm.toLowerCase())) {
                return true;
            }
        }
        return false;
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
            return this.compareSearchStrings(item.name, searchTerm) ||
                this.compareSearchStrings(category, searchTerm) ||
                this.compareSearchStrings(item.description, searchTerm) ||
                (item.customCategory && this.searchInCategoryFilters(item, searchTerm));
        });
        this.filteredStoreList = this.filteredStoreList.filter((store) => {
            let ret
            for (let au of aux) {
                ret = ret || (au.storeId == store.id);
            }
            return ret || this.compareSearchStrings(store.name, searchTerm);
        });
    }
    searchInCategoryFilters(item: Item, searchTerm: String) {
        for (let catFilter of item.categoryFilters) {
            if (this.compareSearchStrings(catFilter.name, searchTerm)) {
                return true;
            }
        }
        return false;
    }
    searchInCategoryFiltersById(categoryId: String, category: CategoryStore) {
        for (let systemCategory of category.systemCategories) {
            if (systemCategory.id === categoryId) {
                return true;
            }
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
        ) {
            return true;
        }
        return false;
    }
    onCancelSearch() {
        this.searchTerm = "";
        this.resetFilters(false);
    }
    bookmark(store) {
        if (store.isFav) {
            //remove
            let newFav = this.user.favorites.filter(e => e !== store.id);
            this.user.favorites = newFav;
        } else {
            //add
            this.user.favorites.push(store.id);
        }
        store.isFav = !store.isFav;
        this.userProvider.update(this.user);
    }
    restauratsMap() {
        this.analyticsProvider.logEvent(LogEvents.SEE_RESTO_MAP);
        this.nav.push(MapPage, {
            stores: this.processedStoreList
        });
    }
    orderByCloser() {
        this.ClosefilterButtonColor = "#ffffff";
        this.ClosefilterButtonTextColor = "#ffa07a";
        this.orderByDistance();
    }
    orderByRating() {
        this.StarfilterButtonColor = "#ffffff";
        this.StarfilterButtonTextColor = "#ffa07a";
        this.filteredStoreList.sort(function (a, b) {
            if (a.rating > b.rating) {
                return -1
            }
            if (a.rating < b.rating) {
                return 1
            }
            return 0;
        });
    }
    onlyOpen() {
        this.OpenfilterButtonColor = "#ffffff";
        this.OpenfilterButtonTextColor = "#ffa07a";
        this.filteredStoreList = this.filteredStoreList.filter((store) => {
            return (this.getIfOpen(store));
        });
    }
    getIfOpen(store) {
        let time = this.generalProvider.getCalculatedTime();
        return this.commonCodeProvider.storeIsOpen(store, time).status != false;
    }
    filterByCardDiscounts() {
        this.filteredStoreList = this.filteredStoreList.filter((store: Store) => {
            return store.cardDiscounts && store.cardDiscounts.length > 0;
        });
    }
    async getAllItems() {
        if (!this.itemList) {
            this.loadingProvider.present();
            this.itemList = await this.itemProvider.getAllItems();
            this.loadingProvider.dismiss();
        }
    }
    getStoresPromos() {
        this.promoStores = [];
        let allMenus = this.itemProvider.getAllMenus();
        let allPreloadedMenus = this.itemProvider.getAllPreloadedMenus();
        let storeMenu: RestoMenu;
        let storePreloadedMenu: PreLoadedMenu;
        if (this.filteredStoreList) {
            for (let i = 0; i < this.filteredStoreList.length; i++) {
                let storePushed = false;
                const store: Store = this.filteredStoreList[i];
                store.activePromotion = null;
                storeMenu = allMenus.find(am => {
                    return am.storeId == store.id
                });
                if (storeMenu && this.hasActiveMenu(storeMenu)) {
                    if (storeMenu.restoMenuType.menuGlobalRef) {
                        storePreloadedMenu = allPreloadedMenus.find(ap => {
                            return ap.id == storeMenu.restoMenuType.menuGlobalRef.id
                        });
                    } else if (storeMenu.restoMenuType.menuTableOpeningRef) {
                        storePreloadedMenu = allPreloadedMenus.find(ap => {
                            return ap.id == storeMenu.restoMenuType.menuTableOpeningRef.id
                        })
                    } else if (storeMenu.restoMenuType.menuTakeAwayRef) {
                        storePreloadedMenu = allPreloadedMenus.find(ap => {
                            return ap.id == storeMenu.restoMenuType.menuTakeAwayRef.id
                        })
                    }
                    if (storePreloadedMenu) {
                        if (store.generalPromotion && store.generalPromotion.activated && this.storeProvider.hasPromo(store.generalPromotion, this.navigation)) {
                            this.promoStores.push(store);
                            store.activePromotion = store.generalPromotion;
                            continue;
                        }
                        let categories = [];
                        for (let l = 0; l < storePreloadedMenu.categories.length; l++) {
                            const cats = storePreloadedMenu.categories[l];
                            if (cats.promotions && cats.promotions.storeId == store.id) {
                                categories.push(cats);
                            }
                            for (let z = 0; z < cats.items.length; z++) {
                                const item = cats.items[z];
                                let itemFound = this.itemList.find(i => i.id == item.id);
                                if (itemFound && itemFound.promotions && itemFound.promotions.activated && itemFound.isActive) {
                                    if (this.storeProvider.hasPromo(itemFound.promotions, this.navigation)) {
                                        storePushed = true;
                                        this.promoStores.push(store);
                                        store.activePromotion = itemFound.promotions;
                                        break;
                                    }
                                }
                            }
                            if (storePushed) break;
                        }
                        if (categories && !storePushed) {
                            for (let n = 0; n < categories.length; n++) {
                                const cat = categories[n];
                                if (cat.promotions && cat.promotions.activated && this.storeProvider.hasPromo(cat.promotions, this.navigation)) {
                                    storePushed = true;
                                    this.promoStores.push(store);
                                    store.activePromotion = cat.promotions;
                                    break;
                                }
                            }
                        }
                    }
                } else {
                    if (store.generalPromotion && store.generalPromotion.activated && this.storeProvider.hasPromo(store.generalPromotion, this.navigation)) {
                        this.promoStores.push(store);
                        store.activePromotion = store.generalPromotion;
                        continue;
                    }
                    let items: any;
                    items = this.itemList.filter(i => {
                        return i.storeId == store.id
                    });
                    if (!storePushed) {
                        for (let i = 0; i < items.length; i++) {
                            const item = items[i];
                            if (item.promotions && item.promotions.activated && item.isActive && this.storeProvider.hasPromo(item.promotions, this.navigation)) {
                                storePushed = true;
                                this.promoStores.push(store);
                                store.activePromotion = item.promotions;
                                break;
                            }
                        }
                    }
                    for (let i = 0; i < store.categoryStore.length; i++) {
                        const category = store.categoryStore[i];
                        if (category.promotions && category.promotions.activated && category.isActive && this.storeProvider.hasPromo(category.promotions, this.navigation)) {
                            storePushed = true;
                            this.promoStores.push(store);
                            store.activePromotion = category.promotions;
                            break;
                        }
                    }
                }
                if (storePushed) continue;
                // search for active coupons
                if (this.offerCuponProvider.hasActiveCoupons(store)) {
                    this.promoStores.push(store);
                    continue;
                }
                if ((this.navigation == 0 || this.navigation == 1) && this.storeProvider.hasActiveValidGifts(store)) {
                    this.promoStores.push(store);
                    continue;
                }
            }
        }
        return this.promoStores;
    }
    hasActiveMenu(storeMenu: RestoMenu) {
        if (!storeMenu.restoMenuType) return false;
        const type = storeMenu.restoMenuType;
        if (type.menuGlobalRef) return true;
        else if (this.viewType === ViewTypes.TAKE_AWAY && type.menuTakeAwayRef) return true;
        else if (this.viewType !== ViewTypes.TAKE_AWAY && type.menuTableOpeningRef) return true;
        return false;
    }
    onlyAvailable() {
        this.AvailablefilterButtonColor = "#ffffff";
        this.AvailablefilterButtonTextColor = "#ffa07a";
        this.filteredStoreList = this.filteredStoreList.filter((store) => {
            return this.getIfOpen(store);
        });
    }
    onlyTakeAway() {
        this.TAfilterButtonColor = "#ffffff";
        this.TAfilterButtonTextColor = "#ffa07a";
        this.filteredStoreList = this.filteredStoreList.filter((store) => {
            return (store.isTakeAway);
        });
    }
    OrderByCeliac() {
        this.celiacfilterButtonColor = "#ffffff";
        this.celiacfilterButtonTextColor = "#ffa07a";
        this.filteredStoreList = this.filteredStoreList.filter((store) => {
            return (store.isCeliac);
        });
    }
    OrderByHypertense() {
        this.hypertensefilterButtonColor = "#ffffff";
        this.hypertensefilterButtonTextColor = "#ffa07a";
        this.filteredStoreList = this.filteredStoreList.filter((store) => {
            return (store.isHyperTense);
        });
    }
    OrderByPromotion() {
        this.promotionfilterButtonColor = "#ffffff";
        this.promotionfilterButtonTextColor = "#ffa07a";
        this.filteredStoreList = this.filteredStoreList.filter((store) => {
            if (store.hasActivePromotions) {
                for (let i = 0; i < store.promotions.length; i++) {
                    if (moment(store.promotions[i].dateFrom).isSameOrAfter(moment(moment.now())) && moment(moment.now()).isSameOrBefore(moment(store.promotions[i].dateTo))) {
                        return store.promotions[i];
                    }
                }
            }
        });
    }
    filterByPriceRange() {
        this.filteredStoreList = this.filteredStoreList.filter((store) => {
            return store.costPerPerson <= this.priceRange.upper && store.costPerPerson >= this.priceRange.lower;
        });
    }
    OrderByDiabetic() {
        this.diabeticfilterButtonColor = "#ffffff";
        this.diabeticfilterButtonTextColor = "#ffa07a";
        this.filteredStoreList = this.filteredStoreList.filter((store) => {
            return (store.isDiabetic);
        });
    }
    searchOnFilter() {
        if (this.searchTerm && this.searchTerm.trim() != '') {
            this.filteredStoreList = this.filteredStoreList.filter((store) => {
                return (store.name.toLowerCase().indexOf(this.searchTerm.toLowerCase()) > -1);
            });
        }
    }
    evaluateFilters(filter) {
        this.setCurrentFilter(filter);
        this.resetFilters(false);
    }
    async resetFilters(sBW: boolean) {
        if (!sBW) {
            this.loadingProvider.present();
        }
        await this.applyFilters();
        this.loadingProvider.dismiss();
    }
    async deleteAllFilters() {
        this.categoriesFiltered = [];
        this.filterCategories = false;
        this.filterSingleCategory = false;
        this.filterPriceRange = false;
        this.filterOpen = false;
        this.filterDiscounts = false;
        this.filterClose = false;
        this.filterStar = false;
        this.filterAvailable = false;
        this.filterCeliac = false;
        this.filterDiabetic = false;
        this.filterHyper = false;
        this.filterFavorites = false;
        this.filterName = false;
        this.filterPrice = false;
        this.priceRange = {
            upper: 2500,
            lower: 100
        }
        this.servicesFilters = [];
        this.moodFilters = [];
        await this.resetFilters(false);
        this.initButtonFilters();
    }
    setCurrentFilter(filter) {
        switch (filter) {
            case "fav": {
                this.filterFavorites = !this.filterFavorites;
                this.filterName = false;
                this.filterStar = false;
                this.filterClose = false;
                this.filterPrice = false;
                break;
            }
            case "name": {
                this.filterName = !this.filterName;
                this.filterFavorites = false;
                this.filterStar = false;
                this.filterClose = false;
                this.filterPrice = false;
                break;
            }
            case "price": {
                this.filterPrice = !this.filterPrice;
                this.filterFavorites = false;
                this.filterStar = false;
                this.filterClose = false;
                this.filterName = false;
                break;
            }
            case "star": {
                this.filterStar = !this.filterStar;
                this.filterFavorites = false;
                this.filterClose = false;
                this.filterPrice = false;
                this.filterName = false;
                break;
            }
            case "close": {
                this.filterClose = !this.filterClose;
                this.filterFavorites = false;
                this.filterStar = false;
                this.filterPrice = false;
                this.filterName = false;
                break;
            }
        }
    }
    async applyFilters() {
        this.filterCount = 0;
        let interval;
        this.filterApplied = false;
        this.isFiltered();
        if (this.marketPlace) {
            this.storesInList = this.storesInList.filter(store => {
                return store.market && store.market.id == this.marketPlace.id
            });
        }
        if (this.filterByIMMAutho) {
            this.filteredStoreList = this.storesInList.filter(s => {
                if (s.IMMAuthorization && s.IMMAuthorization != "") {
                    let date = moment(s.IMMAuthorization, 'YYYY/MM/DD');
                    let now = moment(this.generalProvider.getCalculatedTime().format('YYYY/MM/DD'), 'YYYY/MM/DD');
                    if (date >= now) return true;
                }
                return false;
            });
        } else {
            this.filteredStoreList = this.storesInList;
        }
        if (this.filterSingleCategory) {
            this.filterBySingleCat();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterCategories) {
            this.filterBySelectedCategories();
            this.filterCount += this.categoriesFiltered.length;
            this.filterApplied = true;
        }
        if (this.filterPriceRange) {
            this.filterByPriceRange();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterAvailable) {
            this.onlyAvailable();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterName) {
            this.orderByName();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterPrice) {
            this.orderByPrice();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterFavorites) {
            this.filterByFav();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterCeliac) {
            this.OrderByCeliac();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterClose) {
            this.orderByCloser();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterDiabetic) {
            this.OrderByDiabetic();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterHyper) {
            this.OrderByHypertense();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterOpen) {
            this.onlyOpen();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterDiscounts) {
            this.filterByCardDiscounts();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.filterStar) {
            this.orderByRating();
            this.filterCount++;
            this.filterApplied = true;
        }
        if (this.servicesFilters && this.servicesFilters.length > 0) {
            this.ApplyServicesFilters();
            this.filterApplied = true;
        }
        if (this.moodFilters && this.moodFilters.length > 0) {
            this.ApplyMoodFilters();
            this.filterApplied = true;
        }
        if (this.searchTerm) {
            this.searchByWord();
            this.filterApplied = true;
        }

        /**
         * Filter by zona Take Away
         */
        if (this.navigation == 2) {
            await this.sortStoresByDistance();
        }

        this.processedStoreList = this.filteredStoreList;

        /**
         * Filter by zona Take Away
         */
        if (this.navigation == 2) {
            interval = setInterval(async () => {
                if (!this.filterApplied) {
                    this.getStoresFilter();
                    await this.sortStoresByDistance();
                    this.processedStoreList = this.filteredStoreList;
                } else {
                    clearInterval(interval);
                }
            }, 5000);
        }

        if (this.user && !this.user.menooUser) {
            this.removeTestingStores();
        } else if (!this.user) {
            this.removeTestingStores();
        }
        
        this.checkEmptyList();


    }
    removeTestingStores() {
        if (this.processedStoreList.length > 0) {
            let index = this.processedStoreList.map((s) => {
                return s.id;
            }).indexOf(TEST_MENOO_ID);
            if (this.processedStoreList[index])
                this.processedStoreList.splice(index, 1);
            let index2 = this.processedStoreList.map((s) => {
                return s.id;
            }).indexOf(CHRIST_REST_ID);
            if (this.processedStoreList[index2])
                this.processedStoreList.splice(index2, 1);
        }
    }
    async sortStoresByDistance() {
        try {
            let userLocation = await this.geolocation.getCurrentPosition();
            if (userLocation) {
                /**
                 * Filter restaurants by kilometers of distance
                 */
                this.filteredStoreList = this.filteredStoreList.filter((item) => {

                    if (Number(this.commonCodeProvider.getKilometros(userLocation.coords.latitude, userLocation.coords.longitude, item.lat, item.long)) < NOT_SHOW_STORE_BEYOND) {
                        return item;
                    } else {
                        return false;
                    }
                });
                /**
                 * order restaurants by kilometers of distance
                 */
                this.filteredStoreList = this.filteredStoreList.sort((a, b) => {
                    let distanceA = this.commonCodeProvider.distance(userLocation.coords.latitude, userLocation.coords.longitude, a.lat, a.long);
                    let distanceb = this.commonCodeProvider.distance(userLocation.coords.latitude, userLocation.coords.longitude, b.lat, b.long);
                    if (distanceA < distanceb) return -1;
                    if (distanceA > distanceb) return 1;
                    return 0;
                });
            }
        } catch (e) {
            this.analyticsProvider.logEvent(LogEvents.ERROR_GET_USER_CURRENT_POSITION);
            this.loadingProvider.dismiss();
            this.events.publish('checkLocationEvent');
        }
    }
    ApplyServicesFilters() {
        this.servicesFilters.forEach(service => {
            this.filteredStoreList = this.filteredStoreList.filter((store) => {
                let ret: boolean = false;
                if (!store.services || store.services.length == 0) return false;
                store.services.forEach(s => {
                    if (s == service || s == (" " + service + " ")) ret = true;
                });
                return ret;
            });
        });
        this.filterCount += this.servicesFilters.length;
    }
    ApplyMoodFilters() {
        this.moodFilters.forEach(mood => {
            this.filteredStoreList = this.filteredStoreList.filter((store) => {
                let ret: boolean = false;
                if (!store.moodInPlace || store.moodInPlace.length == 0) return false;
                store.moodInPlace.forEach(m => {
                    if (m == mood || m == (" " + mood + " ")) ret = true;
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
    getCurrentOrder() {
        if (this.currentOrderSubscription) this.currentOrderSubscription.unsubscribe();
        this.currentOrderSubscription = this.orderProvider.getCurrentTA(this.userProvider.getUid()).subscribe(snapshot => {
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
            let dayhours = moment(new Date(now.format('hh:mm')));
            let rethour = moment(this.currentTA[i].takeAwayHour, 'hh:mm').format('hh:mm');
            let tahourretdf = moment.duration(moment(rethour, 'hh:mm').diff(moment(dayhours, 'hh:mm'))).asMinutes();
            var timeTA = moment(this.currentTA[i].orderDate);
            var duration = moment.duration(timeTA.diff(now));
            var hours = duration.asHours();
            if (this.currentTA[i].status != "servido") {
                if (this.daynow == this.tanow && hours > -12) {
                    this.arrayTakeAway.push(this.currentTA[i]);
                    this.arrayTakeAway.sort(function (a, b) {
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
    async checkBook() {
        this.loadingProvider.dismiss();
        let book = this.bookingProvider.bookingCloseToNow;
        new Promise<null>(resolve => {
            if (
                book &&
                !this.tableProvider.getCurrentTableOpening() &&
                !this.swalInprogress && this.navCtrl.getActive().component !== ModalJoinTablePage
            ) {
                this.swalInprogress = true;
                this.blockBook = true;
                setTimeout(() => {
                    this.swalProvider.showGeneric({
                        title: `reserva próxima`,
                        lines: [`¿deseas abrir una mesa?`],
                        type: 'info',
                        options: {
                            'showCancelButton': true,
                            'confirmButtonText': 'abrir mesa',
                            'cancelButtonText': 'volver'
                        }
                    }).then(swal => {
                        if (swal.value) {
                            let component = this.app.getActiveNav().getActive().component;
                            if (component == ModalCmp) component = this.app.getActiveNav().getActive().data.component;
                            if (!this.tableProvider.getCurrentTableOpening() && component !== ModalJoinTablePage) {
                                this.navCtrl.push(ModalJoinTablePage, {
                                    storeId: book.store.id,
                                    booking: book
                                });
                            }
                        }
                        this.swalInprogress = false;
                        resolve(null);
                    })
                }, 100);
            } else {
                resolve(null);
            }
        })
    }
    addOrderBook(book) {
        event.stopPropagation();
        let subs = this.storeProvider.get(book.store.id).subscribe(store => {
            subs.unsubscribe();
            this.nav.push(CategoriesPage, {
                store: store,
                isTakeAway: true,
                isBooking: true,
                bookingRef: book.id
            });
        })
    }
    joinTable() {
        this.user = this.userProvider.getCurrentUser();
        this.user ? this.modalCtrl.create(ModalJoinTablePage).present() : this.navCtrl.push(LoginPage, {
            loginNeeded: true
        });
    }
    onImageLoad(e) {
        e.target.className = "background-secondary";
    }
    async goToRecommendedStore(item: Item) {
        this.analyticsProvider.logEvent(LogEvents.OPEN_RESTO_BY_RECOMENDATION);
        this.loadingProvider.present();
        try {
            const store: Store = await this.storeProvider.getStoreById(item.storeId);
            this.seeDetails(store);
        } catch (err) {
            this.analyticsProvider.logEvent(LogEvents.ERROR_OPEN_RESTO_BY_RECOMENDATION);
            this.swalProvider.showInfo(err, 'error');
        }
    }
    ionViewWillLeave() {
        this.platform.registerBackButtonAction(() => {
            this.nav.pop();
        })
        this.events.unsubscribe("userUpdated");
        this.events.unsubscribe('menu:closed');
        this.events.unsubscribe('menu:opened');
        if (this.currentOrderSubscription) this.currentOrderSubscription.unsubscribe();
        if (this.itemsSubscription) this.itemsSubscription.unsubscribe();
        this.events.unsubscribe('recommendedItemClick');
    }

    getStoresFilter() {
        if (this.marketPlace) {
            this.storesInList = this.storesInList.filter(store => {
                return store.market && store.market.id == this.marketPlace.id
            });
        }
        if (this.filterByIMMAutho) {
            this.filteredStoreList = this.storesInList.filter(s => {
                if (s.IMMAuthorization && s.IMMAuthorization != "") {
                    let date = moment(s.IMMAuthorization, 'YYYY/MM/DD');
                    let now = moment(this.generalProvider.getCalculatedTime().format('YYYY/MM/DD'), 'YYYY/MM/DD');
                    if (date >= now) return true;
                }
                return false;
            });
        } else {
            this.filteredStoreList = this.storesInList;
        }
    }
}
