import { Component } from '@angular/core';
import { ViewChild } from '@angular/core';
import { Navbar, ModalController, MenuController, Events } from 'ionic-angular';
import { NavController, NavParams, Platform } from 'ionic-angular';
import { Cart } from '../../models/cart';
import { CartProvider } from '../../providers/cart/cart';
import { UserProvider, ViewTypes } from '../../providers/user/user';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { MapPage } from '../map/map';
import { BookingCreationPage } from '../bookingCreation/bookingCreation';
import * as moment from 'moment';
import { Store } from '../../models/store';
import { Item } from '../../models/item';
import { PromotionmodalPage } from '../promotionmodal/promotionmodal';
import { GeneralProvider } from '../../providers/API/general/general';
import { PhotosmodalPage } from '../photosmodal/photosmodal';
import { StoreProvider } from '../../providers/store/store';
import { SettingsProvider } from '../../providers/settings/settings';
import { Subscription } from 'rxjs';
import { ItemProvider } from '../../providers/item/item';
import { ItemPage } from '../item/item';
import { CartPage } from '../cart/cart';
import { SwalProvider } from '../../providers/swal/swal';
import { FilterMenu } from '../../models/filterMenu';
import { LoadingProvider } from '../../providers/loading/loading';
import {
    NOT_SHOW_STORE_BEYOND,
    CATEGORY_ROUTE,
    DEFAULT_IMG_PLACEHOLDER,
    DEFAULT_ITEM_THUMB,
    ITEM_DESCRIPTION_LENGTH,
    DEFAULT_CUSTOM_CAT_IMG,
    TIMEOUT_LOADER_CARD,
} from '../../providers/constants';
import { CategoryProvider } from '../../providers/category/category';
import { Promotions } from '../../models/promotions';
import { HomePage } from '../home/home';
import { Keyboard } from 'ionic-native';
import {
    ERROR_TAKEAWAY_UNAVAILABLE,
    ERROR_NO_TAKEAWAY_HOURS_FOR_TODAY,
    ERROR_MENU_NOT_AVAILABLE,
} from '../../providers/errors';
import { LoginPage } from '../login/login';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { RestoMenu } from '../../models/restoMenu';
import { PreLoadedMenu } from '../../models/preLoadedMenu';
import { Market } from '../../models/market';
import { LogEvents, Views, Locals } from '../../providers/enums';
import { SUGGESTIONS, SEARCH_DHISH } from '../../providers/messages';
import { StorageProvider } from '../../providers/storage/storage';
import { PaymentProvider } from '../../providers/payment/payment';
declare var google: any;

@Component({
    selector: 'page-about',
    templateUrl: 'about.html',
})
export class AboutPage {
    @ViewChild('navbar') navBar: Navbar;
    readonly DEFAULT_IMG_PLACEHOLDER: string = DEFAULT_IMG_PLACEHOLDER;
    readonly DEFAULT_CUSTOM_CATEGORY_IMG: string = DEFAULT_CUSTOM_CAT_IMG;
    readonly DEFAULT_ITEM_THUMB: string = DEFAULT_ITEM_THUMB;
    readonly DESCRIPTION_LIMIT: number = ITEM_DESCRIPTION_LENGTH;
    readonly STORE_PHOTOS_SIZE: number = 1400;
    recommendedOptions = {
        mainTitle: SUGGESTIONS,
        showPrice: true,
    };
    user: any;
    store: Store;
    cart: Cart;
    isOpen: boolean = true;
    slideOptsOne = {
        initialSlide: 0,
        slidesPerView: 1,
        autoplay: true,
    };
    today: string;
    canIopen: boolean = false;
    alertPresented: any;
    hideElLugar: boolean = true;
    hidePhotos: boolean = true;
    hideFoods: boolean = true;
    hideServices: boolean = true;
    distanceBeyond: number = NOT_SHOW_STORE_BEYOND;
    isCloseDayCalendar: boolean = true;
    isTakeAwayOpen: boolean;
    promotions: Promotions[];
    showSign: boolean = true;
    openText: string;
    navigation: number = 0;
    subscription: Subscription;
    itemsSubs: Array<Subscription> = [];
    menu: Array<FilterMenu> = [];
    filteredMenu: Array<FilterMenu> = [];
    categoryRoute = CATEGORY_ROUTE;
    categoryItemsSubscription: Array<Subscription> = new Array<Subscription>();
    immediateTA: boolean;
    marketPlace: Market;
    restoMenu: RestoMenu;
    allMenus: Array<PreLoadedMenu>;
    searchTerm: string;
    searchPlaceholder: string = SEARCH_DHISH;
    itemsFound: boolean = true;
    allItems: Array<Item>;
    prevMenu: any;
    itemSubscription: Subscription;
    auxSubscription: Subscription;
    readonly filters = {
        info: 'info',
        menu: 'menu',
    };
    infoFilter: string;
    showDescription: string = '';
    public map: any;
    constructor(
        public platform: Platform,
        public nav: NavController,
        public navParams: NavParams,
        private swalProvider: SwalProvider,
        public itemProvider: ItemProvider,
        public generalProvider: GeneralProvider,
        public categoryProvider: CategoryProvider,
        public cartProvider: CartProvider,
        public userProvider: UserProvider,
        public commonCodeProvider: CommonCodeProvider,
        public modalCtrl: ModalController,
        public menuCtrl: MenuController,
        public navCtrl: NavController,
        public loadingProvider: LoadingProvider,
        public storeProvider: StoreProvider,
        public settingsProvider: SettingsProvider,
        private analyticsProvider: AnalyticsProvider,
        public events: Events,
        public storage: StorageProvider,
        public paymentProvider: PaymentProvider
    ) {
        this.loadingProvider.present();
        this.alertPresented = false;
        this.store = this.navParams.get('store');
        if (this.store) {
            this.analyticsProvider.trackPage(Views.ABOUT + ' ' + this.store.name);
        }
        this.user = this.navParams.get('user');
        this.marketPlace = this.navParams.get('market');
        this.immediateTA = this.navParams.get('immediateTA');
        if (this.user == null || this.user == undefined) {
            this.user = userProvider.getCurrentUser();
        }
        this.today = moment(moment.now()).format('DD [de] MMM');
        this.applyNavigation();
        this.cart = this.cartProvider.get();
        this.itemSubscription = this.itemProvider
            .subToStoreItems(this.store.id)
            .subscribe(async (res) => {
                this.allItems = res;
            });
        this.categoryItemsSubscription.push(this.itemSubscription);
    }
    setFavoriteProperty() {
        if (
            this.user &&
            this.user.favorites &&
            this.store &&
            this.user.favorites.includes(this.store.id)
        )
            this.store.isFav = true;
        else this.store.isFav = false;
    }
    ionViewDidLeave() {
        this.cart = this.cartProvider.get();
        if (this.itemSubscription) this.itemSubscription.unsubscribe;
        this.itemSubscription = null;
        if (
            this.categoryItemsSubscription &&
            this.categoryItemsSubscription.length > 0
        ) {
            for (let sub of this.categoryItemsSubscription) {
                sub.unsubscribe();
            }
            this.categoryItemsSubscription = [];
        }
        this.storeChecks();
    }
    async ionViewDidLoad() {
        if (this.navParams.get('menuSelected')) {
            this.infoFilter = this.filters.menu;
        }
        if (this.navParams.get('direction')) {
            this.navigation = this.navParams.get('direction');
        }
        if (this.infoFilter == this.filters.info) {
            this.initializeMap();
        }
        if (this.platform.is('cordova')) {
            Keyboard.disableScroll(false);
        }
        if (this.store) {
            await this.getCards();
        }
    }
    ionViewDidEnter() {

        this.navBar.backButtonClick = () => {
            if (this.cart.total > 0) {
                this.confirmLeaving();
            } else {
                this.menuCtrl.enable(true);
                this.nav.pop();
            }
        };
        this.events.subscribe('recommendedItemClick', (item) => {
            this.auxSubscription = this.itemProvider
                .get(item.itemId)
                .subscribe((it) => {
                    it.price = item.price;
                    it.discountCalculated = true;
                    this.viewItem(it);
                });
        });

    }
    ionViewWillLeave() {
        if (this.subscription) {
            this.subscription.unsubscribe();
        }
        this.events.unsubscribe('recommendedItemClick');
        this.loadingProvider.dismiss();
    }
    async confirmLeaving() {
        const swal = await this.swalProvider.showClearCart();
        if (swal.value) {
            this.cartProvider.emptyCart();
            this.menuCtrl.enable(true);
            this.nav.pop();
        }
    }
    applyNavigation() {
        switch (this.userProvider.getNavigation()) {
            case ViewTypes.BOOKING: {
                this.navigation = 0;
                this.infoFilter = this.filters.menu;
                break;
            }
            case ViewTypes.EAT_IN_RESTAURANT: {
                this.navigation = 1;
                this.infoFilter = this.filters.menu;
                break;
            }
            case ViewTypes.TAKE_AWAY: {
                this.navigation = 2;
                this.infoFilter = this.filters.menu;
                this.recommendedOptions['isTA'] = true;
                break;
            }
            case ViewTypes.MARKET_PLACE: {
                this.navigation = 3;
                this.infoFilter = this.filters.menu;
                break;
            }
        }
    }
    async ionViewWillEnter() {
        this.loadingProvider.present();
        this.isTakeAwayOpen = false;
        this.subscription = this.storeProvider.storesSubject.subscribe(
            async (res) => {
                let restoExist = res.find((sto) => {
                    return sto.id == this.store.id;
                });
                if (restoExist) {
                    restoExist.resizedPhotos = this.store.resizedPhotos;

                    this.storeProvider.getActiveCoupon(restoExist).then((coupon) => {
                        restoExist.activeCoupon = coupon
                    });

                    restoExist.activeGift =
                        this.storeProvider.hasActiveValidGifts(restoExist);
                    this.store = restoExist;
                    let aux: any = await this.storeProvider.getRestoMenusOnce(
                        this.store.id
                    );
                    this.restoMenu = aux;
                    aux = await this.storeProvider.getPreLoadedMenusOnce(this.store.id);
                    this.allMenus = aux ? aux.menu : null;
                    await this.storeChecks();
                    this.checkIfItsEditing(this.store);
                    if (this.itemSubscription) this.itemSubscription.unsubscribe();
                    this.itemSubscription = null;
                    this.initItemsSubs();
                } else {
                    this.loadingProvider.dismiss();
                    this.nav.pop();
                }
                if (this.store && this.store.promotions)
                    this.promotions = this.store.promotions.filter(
                        (p) => p.active == true
                    );
            }
        );
        this.platform.registerBackButtonAction(() => {
            let view = this.nav.getActive();
            if (view.component.name == Views.ABOUT) {
                if (this.navCtrl.canGoBack()) {
                    if (this.navigation === 2) {
                        this.analyticsProvider.logEvent(LogEvents.BACK_TA);
                    }
                    this.cart.total > 0 ? this.confirmLeaving() : this.nav.pop();
                } else {
                    this.nav.setRoot(HomePage);
                }
            }
        });
        await this.getResizedPhotos();
    }
    showSegment() {
        if (this.infoFilter === this.filters.menu) {
            this.initItemsSubs();
        } else {
            this.initializeMap();
        }
    }
    toggleDescription(name: string) {
        this.showDescription = this.showDescription !== name ? name : '';
    }
    async initItemsSubs() {
        if (this.allItems.length === 0) {
            return;
        }
        if (!this.filteredMenu || this.filteredMenu.length == 0) {
            if (this.restoMenu) {
                try {
                    let menu;
                    let items;
                    let category;
                    let loadedItems;
                    let existsInPreMenu;
                    let canCollapse = this.store.collapseCategories;
                    let promotions;
                    menu = await this.itemProvider.evaluateRestoMenu(
                        this.store.id,
                        this.userProvider.getNavigation()
                    );
                    let categories = await this.categoryProvider.returnAllCats(
                        this.store.id
                    );
                    this.menu = [];
                    for (let cat of menu.categories) {
                        promotions = null;
                        items = [];
                        category = categories.find((c) => {
                            return c.id == cat.catId;
                        });
                        if (
                            cat.promotions &&
                            cat.promotions.activated &&
                            cat.promotions.table &&
                            (this.navigation == 1 || this.navigation == 0)
                        )
                            promotions = cat.promotions;
                        else if (
                            cat.promotions &&
                            cat.promotions.activated &&
                            cat.promotions.takeAway &&
                            this.navigation == 2
                        )
                            promotions = cat.promotions;
                        else if (
                            cat.promotions &&
                            cat.promotions.activated &&
                            cat.promotions.market &&
                            this.navigation == 3
                        )
                            promotions = cat.promotions;
                        else if (
                            this.store.generalPromotion &&
                            this.store.generalPromotion.activated &&
                            this.store.generalPromotion.table &&
                            (this.navigation == 1 || this.navigation == 0)
                        )
                            promotions = this.store.generalPromotion;
                        else if (
                            this.store.generalPromotion &&
                            this.store.generalPromotion.activated &&
                            this.store.generalPromotion.takeAway &&
                            this.navigation == 2
                        )
                            promotions = this.store.generalPromotion;
                        else if (
                            this.store.generalPromotion &&
                            this.store.generalPromotion.activated &&
                            this.store.generalPromotion.market &&
                            this.navigation == 3
                        )
                            promotions = this.store.generalPromotion;
                        items = this.itemProvider.loadAllItems(
                            items,
                            cat.items,
                            this.allItems,
                            this.store
                        );
                        this.calculatePriceIfDiscount(items, promotions);
                        if (category) {
                            if (items && items.length > 0) {
                                if (this.prevMenu) {
                                    existsInPreMenu = this.prevMenu.find((menuCat) => {
                                        return menuCat.id == category.id;
                                    });
                                }
                                loadedItems = true;
                                this.menu.push({
                                    id: category.id,
                                    name: category.name,
                                    fileName: category.fileName ?
                                        this.categoryRoute + category.fileName :
                                        this.DEFAULT_CUSTOM_CATEGORY_IMG,
                                    promotion: promotions ? promotions : null,
                                    items: items,
                                    collapsed: existsInPreMenu ?
                                        existsInPreMenu.collapsed :
                                        canCollapse,
                                });
                            }
                        }
                    }
                    this.filteredMenu = this.commonCodeProvider.cloneArray(this.menu);
                    this.filteredMenu = this.itemProvider.filterUniqueCategories(this.filteredMenu);
                    this.filteredMenu.map((item) => {
                        this.FilterDiscountByItems(item, this.navigation).then((data) => {
                            item.discountByItem = data
                        })
                    })
                    if (!loadedItems) this.loadTraditionalMenu();
                    this.menu.length == 0 ?
                        await this.loadTraditionalMenu() :
                        this.loadingProvider.dismiss();
                    this.prevMenu = this.filteredMenu;
                } catch (err) {
                    this.analyticsProvider.logEvent(LogEvents.ERROR_LOAD_CUSTOM_MENU)
                    await this.loadTraditionalMenu();
                }
            } else {
                await this.loadTraditionalMenu();
            }
        } else {
            this.loadingProvider.dismiss();
        }
    }
    async loadTraditionalMenu() {
        this.menu = [];
        let canCollapse = this.store.collapseCategories;
        let categories = await this.categoryProvider.returnAllCats(this.store.id);
        let foundCat;
        let categoryStoreArray = this.commonCodeProvider.cloneArray(
            this.store.categoryStore
        );
        let promotions;
        categoryStoreArray = this.store.categoryStore.filter((cat) => {
            return cat.isActive != false;
        });
        categoryStoreArray.forEach((cat) => {
            foundCat = categories.find((systemCat) => {
                return systemCat.id == cat.id;
            });
            if (foundCat) {
                canCollapse = this.store.collapseCategories && canCollapse;
                cat.fileName = foundCat.fileName;
            }
        });
        let hasItems = false;
        let existsInPreMenu;
        for (let category of categoryStoreArray) {
            promotions = null;
            if (
                category.promotions &&
                category.promotions.activated &&
                category.promotions.table &&
                (this.navigation == 1 || this.navigation == 0)
            )
                promotions = category.promotions;
            else if (
                category.promotions &&
                category.promotions.activated &&
                category.promotions.takeAway &&
                this.navigation == 2
            )
                promotions = category.promotions;
            else if (
                category.promotions &&
                category.promotions.activated &&
                category.promotions.market &&
                this.navigation == 3
            )
                promotions = category.promotions;
            else if (
                this.store.generalPromotion &&
                this.store.generalPromotion.activated &&
                this.store.generalPromotion.table &&
                (this.navigation == 1 || this.navigation == 0)
            )
                promotions = this.store.generalPromotion;
            else if (
                this.store.generalPromotion &&
                this.store.generalPromotion.activated &&
                this.store.generalPromotion.takeAway &&
                this.navigation == 2
            )
                promotions = this.store.generalPromotion;
            else if (
                this.store.generalPromotion &&
                this.store.generalPromotion.activated &&
                this.store.generalPromotion.market &&
                this.navigation == 3
            )
                promotions = this.store.generalPromotion;
            let items = this.allItems
                .sort((a, b) => {
                    return a.name.localeCompare(b.name, undefined, {
                        numeric: true,
                        sensitivity: 'base',
                    });
                })
                .filter((item) => {
                    return (
                        item.categoryId == category.categoryId ||
                        (item.categoryId == category.id && item.isActive)
                    );
                });
            if (items.length > 0) {
                this.calculatePriceIfDiscount(items, promotions);
                if (this.prevMenu) {
                    existsInPreMenu = this.prevMenu.find((menuCat) => {
                        return menuCat.id == category.id;
                    });
                }
                hasItems = true;
                this.menu.push({
                    id: category.id,
                    name: category.name,
                    fileName: category.fileName ?
                        this.categoryRoute + category.fileName :
                        this.DEFAULT_CUSTOM_CATEGORY_IMG,
                    items: items,
                    promotion: promotions ? promotions : null,
                    collapsed: existsInPreMenu ? existsInPreMenu.collapsed : canCollapse,
                });
            }
        }
        if (!hasItems) {
            this.swalProvider.showInfo(ERROR_MENU_NOT_AVAILABLE, 'info');
            this.isTakeAwayOpen = false;
            this.nav.pop();
        }
        this.prevMenu = this.filteredMenu;
        this.filteredMenu = this.commonCodeProvider.cloneArray(this.menu);
        this.filteredMenu = this.itemProvider.filterUniqueCategories(this.filteredMenu);
        this.filteredMenu.map((item) => {
            this.FilterDiscountByItems(item, this.navigation).then((data) => {
                item.discountByItem = data
            })
        })
        this.cartProvider.refreshCart();
        this.loadingProvider.dismiss();
    }
    async storeChecks() {
        let time = this.generalProvider.getCalculatedTime();
        const storeOpen = await this.commonCodeProvider.storeIsOpen(this.store, time);
        this.isOpen = storeOpen.status != false;
        this.openText = storeOpen.text || '';
        this.store.hasAvailability = this.checkStoreHasAvailability();
        this.isCloseDayCalendar =
            this.commonCodeProvider.checkIfTodayIsClosedDayCalendar(this.store, time);
        this.checkTakeAwayAvailability();
    }
    checkIfItsEditing(store) {
        if (store.isEditing || !store.inProduction || store.isBlocked) {
            this.swalProvider.showIsEditingError();
            this.nav.popToRoot();
        }
    }
    checkStoreHasAvailability() {
        if (this.store.tables) {
            for (let table of this.store.tables) {
                if (!table.isBusy) {
                    return true;
                }
            }
        }
        return false;
    }
    bookmark() {
        if (!this.user.favorites) {
            this.user.favorites = [];
        }
        if (this.store.isFav) {
            //remove
            let newFav = this.user.favorites.filter((e) => e !== this.store.id);
            this.store.isFav = false;
            this.user.favorites = newFav;
        } else {
            //add
            if (!this.user.favorites) {
                this.user.favorites = [];
            }
            this.user.favorites.push(this.store.id);
            this.store.isFav = true;
        }
        this.userProvider.updateFavs(this.user);
    }
    checkTakeAwayAvailability() {
        let time = this.generalProvider.getCalculatedTime();
        let indexOfWeek = moment().day();
        this.isTakeAwayOpen =
            this.store.daysSchedule[indexOfWeek].open &&
            this.store.categoryStore &&
            this.store.categoryStore.length > 0 &&
            this.store.availability &&
            this.commonCodeProvider.checkCalendar(
                this.store,
                this.generalProvider.getCalculatedTime()
            ).status;
        if (this.navigation != 0 && this.showSign) {
            if (!this.isTakeAwayOpen) {
                this.swalProvider.showInfo(ERROR_TAKEAWAY_UNAVAILABLE, 'info');
            }
            let now = moment(time, 'YYYY-MM-DD HH:mm');
            let shift = this.commonCodeProvider.checkShift(this.store, now, true);
            let firstOpenVsNow = shift.closes > now;
            let secondShiftVsNow = shift.secondCloses && shift.secondCloses > now;
            if (!(this.isTakeAwayOpen && (firstOpenVsNow || secondShiftVsNow))) {
                if (this.userProvider.getNavigation() == ViewTypes.TAKE_AWAY) {
                    this.swalProvider.showInfo(ERROR_NO_TAKEAWAY_HOURS_FOR_TODAY, 'info');
                    this.isTakeAwayOpen = false;
                }
            }
            this.showSign = false;
        }
    }
    createBooking(store) {
        this.analyticsProvider.logEvent(LogEvents.CREATE_BOOKING);
        this.user = this.userProvider.getCurrentUser();
        this.user ?
            this.nav.push(BookingCreationPage, {
                store: store
            }) :
            this.navCtrl.push(LoginPage, {
                loginNeeded: true
            });
    }
    goToMap(store) {
        this.nav.push(MapPage, {
            store: store
        });
    }
    initializeMap() {
        let latitude = this.store.lat;
        let longitude = this.store.long;
        // create a new map by passing HTMLElement
        let mapEle: HTMLElement = document.getElementById('map_canvas_store');
        // create LatLng object
        let myLatLng = {
            lat: latitude,
            lng: longitude
        };
        var myOptions = {
            zoom: 15,
            center: myLatLng,
            mapTypeControlOptions: {
                mapTypeIds: [],
            }, // here´s the array of controls
            disableDefaultUI: true, // a way to quickly hide all controls
            mapTypeControl: true,
            scaleControl: true,
            zoomControl: false,
            zoomControlOptions: {
                style: google.maps.ZoomControlStyle.SMALL,
            },
            mapTypeId: google.maps.MapTypeId.ROADMAP,
        };
        this.map = new google.maps.Map(mapEle, myOptions);
        let icon = {
            url: 'assets/icon/menoo_map_marker.svg',
            anchor: new google.maps.Point(25, 50),
            scaledSize: new google.maps.Size(50, 50),
        };
        google.maps.event.addListenerOnce(this.map, 'idle', () => {
            let marker = new google.maps.Marker({
                position: myLatLng,
                map: this.map,
                icon: icon,
            });
            marker.setMap(this.map);
            mapEle.classList.add('show-map');
        });
    }
    redirectInstagram() {
        window.open(this.store.instagram, '_system', 'location=no');
    }
    redirectWebPage() {
        window.open(this.store.webPageLink);
    }
    redirectFacebook() {
        if (this.platform.is('android')) {
            window.open(
                'fb://facewebmodal/f?href=' + this.store.facebook,
                '_system',
                'location=no'
            );
        } else if (this.platform.is('iOS')) {
            window.open(
                'fb://page/' + this.store.facebookId,
                '_system',
                'location=no'
            );
        } else {
            window.open(this.store.facebook, '_system', 'location=no');
        }
    }
    redirectTwitter() {
        window.open(this.store.twitter, '_system', 'location=no');
    }
    openPhotosModal() {
        const modalPhoto = this.modalCtrl.create(PhotosmodalPage, {
            store: this.store,
        });
        modalPhoto.present();
    }
    showPromotionModal(promotion) {
        let modal = this.modalCtrl.create(
            PromotionmodalPage, {
            promotion: promotion
        }, {
            cssClass: 'promotionModal'
        }
        );
        modal.present();
    }
    viewItem(item) {
        if (
            (this.isTakeAwayOpen && this.navigation == 2 && !this.immediateTA) ||
            ((this.immediateTA || this.navigation == 3) && this.isTakeAwayOpen)
        ) {
            this.user = this.userProvider.getCurrentUser();
            if (!this.user)
                return this.navCtrl.push(LoginPage, {
                    loginNeeded: true
                });
            this.loadingProvider.present();
            if (this.auxSubscription) this.auxSubscription.unsubscribe();

            this.analyticsProvider.logEvent(
                this.navigation == 2 ? LogEvents.SELECT_PRODUCT_TA :
                    LogEvents.SELECT_PRODUCT_TABLE
            );

            this.nav.push(ItemPage, {
                item: item,
                store: this.store,
                isTakeAway: this.navigation == 2,
                market: this.marketPlace,
                immediateTA: this.immediateTA,
            });
        } else {
            return;
        }
    }
    async goToCart() {
        const storeOpen = await this.commonCodeProvider.storeIsOpen(
            this.store,
            this.generalProvider.getCalculatedTime())
        if (
            (this.isTakeAwayOpen && this.navigation == 2 && !this.immediateTA) ||
            ((this.immediateTA || this.navigation == 3) && storeOpen.status)) {
            this.user = this.userProvider.getCurrentUser();
            this.user ?
                this.nav.push(CartPage, {
                    isTakeAway: true,
                    store: this.store,
                    immediateTA: this.immediateTA,
                    market: this.marketPlace,
                }) :
                this.navCtrl.push(LoginPage, {
                    loginNeeded: true
                });
        }
    }
    onImageLoad(e) {
        e.target.className = 'background-secondary';
    }
    async getResizedPhotos() {
        this.store.resizedPhotos = [];
        if (this.store && this.store.photos) {
            for (let i = 0; i < this.store.photos.length; i++) {
                const photo = this.store.photos[i];
                const resizedPhoto = await this.commonCodeProvider.getResizedImg(
                    photo,
                    this.STORE_PHOTOS_SIZE
                );
                this.store.resizedPhotos.push({
                    resized: resizedPhoto,
                    original: photo,
                });
            }
        }
    }
    triggerInput(ev: any) {
        let val = ev.target.value;
        this.searchTerm = val;
        this.filteredMenu = this.commonCodeProvider.cloneArray(this.menu);
        this.filteredMenu = this.itemProvider.filterUniqueCategories(this.filteredMenu);
        this.filteredMenu.map((item) => {
            this.FilterDiscountByItems(item, this.navigation).then((data) => {
                item.discountByItem = data
            })
        })
        if (this.searchTerm == '') {
            if (this.subscription) {
                this.subscription.unsubscribe();
            }
            this.itemsFound = true;
        } else {
            this.applyNameFilter();
        }
    }
    logFocus() {
        this.analyticsProvider.logEvent(LogEvents.SEARCH_ITEM);
    }
    closeKeyboard() {
        Keyboard.close();
    }
    onCancelSearch(ev: any) {
        this.searchTerm = '';
        if (this.subscription) this.subscription.unsubscribe();
        this.filteredMenu = this.commonCodeProvider.cloneArray(this.menu);
        this.filteredMenu = this.itemProvider.filterUniqueCategories(this.filteredMenu);
        this.filteredMenu.map((item) => {
            this.FilterDiscountByItems(item, this.navigation).then((data) => {
                item.discountByItem = data
            })
        })
        this.itemsFound = true;
    }
    searchByWord() {
        if (this.searchTerm && this.searchTerm.trim() != '') {
            this.filterBySearchTerm(this.searchTerm);
        }
    }
    async filterBySearchTerm(searchTerm: String) {
        if (this.subscription) this.subscription.unsubscribe();
        for (let i = 0; i < this.filteredMenu.length; i++) {
            const cat = this.filteredMenu[i];
            cat.items = cat.items.filter((item: Item) => {
                // fix para items viejos con category como Object en vez de String
                let category;
                let auxOldItem: any = item;
                if (typeof item.category === 'string') {
                    category = item.category;
                } else if (auxOldItem.category.name) {
                    category = auxOldItem.category.name;
                }
                return (
                    this.compareSearchStrings(item.name, searchTerm) ||
                    this.compareSearchStrings(category, searchTerm) ||
                    this.compareSearchStrings(item.description, searchTerm) ||
                    (item.customCategory &&
                        this.searchInCategoryFilters(item, searchTerm))
                );
            });
        }
        this.searchReturnedAnyItems(this.filteredMenu);
    }
    compareSearchStrings(compareTo: String, searchTerm: String) {
        if (
            searchTerm &&
            compareTo &&
            compareTo
                .toLowerCase()
                .replace(/[\u0300-\u036f]/g, '') //Para buscar tildes
                .toLowerCase()
                .indexOf(searchTerm.toLowerCase()) > -1
        ) {
            return true;
        }
        return false;
    }
    searchInCategoryFilters(item: Item, searchTerm: String) {
        for (let catFilter of item.categoryFilters) {
            if (this.compareSearchStrings(catFilter.name, searchTerm)) {
                return true;
            }
        }
        return false;
    }
    applyNameFilter() {
        if (this.searchTerm) {
            this.searchByWord();
        }
    }
    searchReturnedAnyItems(menu) {
        let entered: boolean = false;
        menu.forEach((cat) => {
            if (cat.items.length > 0) {
                entered = true;
            }
        });
        if (entered) {
            this.itemsFound = true;
        } else {
            this.itemsFound = false;
        }
    }
    async collpase(category) {
        category.collapsed = !category.collapsed;
        if (!category.collapsed) {
            await new Promise((resolve) => {
                setTimeout(() => {
                    let y = document.getElementById(category.id);
                    if (y) y.scrollIntoView();
                    resolve(true);
                }, 100);
            });
        }
    }
    calculatePriceIfDiscount(items: Item[], promotion) {
        for (let i = 0; i < items.length; i++) {
            let item = items[i];
            if (
                item.promotions &&
                item.promotions.activated &&
                item.promotions.table &&
                (this.navigation == 0 || this.navigation == 1)
            ) {
                item.priceWithDiscount = Number(
                    (
                        item.price -
                        (Number(item.promotions.discount.replace('%', '')) * item.price) /
                        100
                    ).toFixed(2)
                );
                item.priceWithDiscountTA = item.priceTA;
                item.priceWithDiscountMarket = item.priceTA;
                item = this.itemProvider.setDiscountsOptions(item,item.promotions.discount.replace('%', ''));

            } else if (
                item.promotions &&
                item.promotions.activated &&
                item.promotions.takeAway &&
                this.navigation == 2
            ) {
                item.priceWithDiscount = item.price;
                item.priceWithDiscountTA = Number(
                    (
                        item.priceTA -
                        (Number(item.promotions.discount.replace('%', '')) * item.priceTA) /
                        100
                    ).toFixed(2)
                );
                item.priceWithDiscountMarket = item.priceTA;
                item = this.itemProvider.setDiscountsOptions(item,item.promotions.discount.replace('%', ''));
            } else if (
                item.promotions &&
                item.promotions.activated &&
                item.promotions.market &&
                this.navigation == 3
            ) {
                item.priceWithDiscount = item.price;
                item.priceWithDiscountTA = item.priceTA;
                item.priceWithDiscountMarket = Number(
                    (
                        item.priceTA -
                        (Number(item.promotions.discount.replace('%', '')) * item.priceTA) /
                        100
                    ).toFixed(2)
                );
                item = this.itemProvider.setDiscountsOptions(item,item.promotions.discount.replace('%', ''));

            } else if (
                promotion &&
                promotion.table &&
                (this.navigation == 0 || this.navigation == 1)
            ) {
                item.priceWithDiscount = Number(
                    (
                        item.price -
                        (Number(promotion.discount.replace('%', '')) * item.price) / 100
                    ).toFixed(2)
                );
                item.priceWithDiscountTA = item.priceTA;
                item.priceWithDiscountMarket = item.priceTA;
                item = this.itemProvider.setDiscountsOptions(item,promotion.discount.replace('%', ''));
            } else if (promotion && promotion.takeAway && this.navigation == 2) {
                item.priceWithDiscount = item.price;
                item.priceWithDiscountTA = Number(
                    (
                        item.priceTA -
                        (Number(promotion.discount.replace('%', '')) * item.priceTA) / 100
                    ).toFixed(2)
                );
                item.priceWithDiscountMarket = item.priceTA;
                item = this.itemProvider.setDiscountsOptions(item,promotion.discount.replace('%', ''));
            } else if (promotion && promotion.market && this.navigation == 3) {
                item.priceWithDiscount = item.price;
                item.priceWithDiscountTA = item.priceTA;
                item.priceWithDiscountMarket = Number(
                    (
                        item.priceTA -
                        (Number(promotion.discount.replace('%', '')) * item.priceTA) / 100
                    ).toFixed(2)
                );
                item = this.itemProvider.setDiscountsOptions(item,promotion.discount.replace('%', ''));
            } else {
                item.priceWithDiscount = item.price;
                item.priceWithDiscountTA = item.priceTA;
                item.priceWithDiscountMarket = item.priceTA;
                item = this.itemProvider.setDiscountsOptions(item, '0')
            }
        }
    }
    /**
     * get credit cards user and save local storage
     */
    async getCards() {
        let cards = await this.paymentProvider.getCards(this.store) || [];
        await new Promise(() => {
            setTimeout(() => {
                this.storage.set(Locals.CREDIT_CARDS, JSON.stringify(cards));
            }, TIMEOUT_LOADER_CARD);
        });
    }
    async FilterDiscountByItems(category: FilterMenu, navigation) {

        let text = '';
        if (!category.promotion) {
            category.items.map((item) => {
                if (item.promotions.discount) {
                    if (item.promotions.activated) {
                        if ((navigation == 1 || navigation == 0) && item.promotions.table) {
                            text = item.promotions.discount + ' OFF ' + item.promotions.name;
                        }
                        if (navigation == 2 && item.promotions.takeAway) {
                            text = item.promotions.discount + ' OFF ' + item.promotions.name;
                        }
                        if (navigation == 3 && item.promotions.market) {
                            text = item.promotions.discount + ' OFF ' + item.promotions.name;
                        }
                    }
                }
            });
        }
        return text;
    }

     
}