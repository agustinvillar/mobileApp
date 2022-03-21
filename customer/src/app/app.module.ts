import { InAppBrowser } from '@ionic-native/in-app-browser';
import { CardsPage } from './../pages/cards/cards';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { IonicImageViewerModule } from 'ionic-img-viewer';
import { IonicApp, IonicModule } from 'ionic-angular';
import { MyApp } from './app.component';
import { SendCodePhonePage } from '../pages/verify-number-phone/verify-number-phone';
import { BrowserModule } from '@angular/platform-browser';
import { StatusBar } from '@ionic-native/status-bar';
import { MobileAccessibility } from '@ionic-native/mobile-accessibility';
import { SplashScreen } from '@ionic-native/splash-screen';
import { IonicStorageModule } from '@ionic/storage';
import { Diagnostic, Keyboard, LocationAccuracy } from 'ionic-native';
import { Device } from '@ionic-native/device';
import { PhotoViewer } from '@ionic-native/photo-viewer';
import { Firebase } from '@ionic-native/firebase';
import { HttpModule } from '@angular/http';
// import { CloudSettings, CloudModule } from '@ionic/cloud-angular';
import { ReactiveFormsModule } from '@angular/forms';
import { BrMaskerModule } from 'brmasker-ionic-3';
import { HttpClientModule } from '@angular/common/http';

// Import the AF2 Module
import { AngularFireModule } from 'angularfire2';
import { AngularFireAuthModule } from 'angularfire2/auth';
import { AngularFirestoreModule } from 'angularfire2/firestore';
import { MultiPickerModule } from 'ion-multi-picker';
import { WheelSelector } from '@ionic-native/wheel-selector';
import { NgxQRCodeModule } from 'ngx-qrcode3';
import { CalendarModule } from 'ion2-calendar';
import { QRScanner } from '@ionic-native/qr-scanner';
import { newDesignModule } from './new-design/new-design.module';

// import providers
import { ApiStoreProvider } from '../providers/API/apiStoreProvider';
import { PaymentProvider } from '../providers/payment/payment';
import { CategoryProvider } from '../providers/category/category';
import { CategoryStoreProvider } from '../providers/categoryStore/categoryStore';
import { ItemProvider } from '../providers/item/item';
import { TakeAwayOpeningProvider } from '../providers/takeAway/takeAway';
import { OrderProvider } from '../providers/order/order';
import { BookingProvider } from '../providers/booking/booking';
import { TableProvider } from '../providers/table/table';
import { MessagingProvider } from '../providers/messagingProvider';
import { StoreProvider } from '../providers/store/store';
import { CartProvider } from '../providers/cart/cart';
import { UserProvider } from '../providers/user/user';
import { OfferCuponProvider } from '../providers/offerCupon/offerCupon';
import { LoadingProvider } from '../providers/loading/loading';
import { NotificationProvider } from '../providers/notification/notification';
import { ChatProvider } from '../providers/chat/chat';
import { NewCategoryProvider } from '../providers/newCategory/newCategory';
import { NotificationUserProvider } from '../providers/notificationUser/notificationUser';
import { AdminNotificationBadgesProvider } from '../providers/adminNotificationBadges/adminNotificationBadges';
import { CommonCodeProvider } from '../providers/commonCode/commonCode';
import { Push } from '@ionic-native/push';
import { SwalProvider } from '../providers/swal/swal';
import { SRIntegrationProvider } from '../providers/SRIntegration/SRIntegration';
import { LaunchNavigator } from '@ionic-native/launch-navigator';

// import pages
import { AboutPage } from '../pages/about/about';
import { CartPage } from '../pages/cart/cart';
import { TableOpeningLandingPage } from '../pages/tableOpeningLanding/tableOpeningLanding';
import { SelectBookingPage } from '../pages/selectBooking/selectBooking';
import { BookingCreationPage } from '../pages/bookingCreation/bookingCreation';
import { BookingCreationLandingPage } from '../pages/bookingCreationLanding/bookingCreationLanding';
import { PayTACheckoutPage } from '../pages/payTACheckout/payTACheckout';
import { PromotionmodalPage } from '../pages/promotionmodal/promotionmodal';
import { CloseTableCheckoutPage } from '../pages/closeTableCheckout/closeTableCheckout';
import { StoreMapPage } from '../pages/storeMap/storeMap';
import { CategoriesPage } from '../pages/categories/categories';
import { ChatDetailPage } from '../pages/chat-detail/chat-detail';
import { ChatsPage } from '../pages/chats/chats';
import { FiltersPage } from '../pages/filters/filters';
import { MapPage } from '../pages/map/map';
import { HomePage } from '../pages/home/home';
import { HelpPage } from '../pages/help/help';
import { HelpTakeAwayPage } from '../pages/helpTakeAway/helpTakeAway';
import { HomeSelectorPage } from '../pages/homeSelector/homeSelector';
import { ItemPage } from '../pages/item/item';
import { LoginPage } from '../pages/login/login';
import { LoginWithMailPage } from '../pages/loginWithMail/loginWithMail';
import { OfferPage } from '../pages/offer/offer';
import { RegisterPage } from '../pages/register/register';
import { ReviewStorePage } from '../pages/reviewStore/reviewStore';
import { SettingPage } from '../pages/setting/setting';
import { ShareAppPage } from '../pages/shareApp/shareApp';
import { ShareTablePage } from '../pages/shareTable/shareTable';
import { SplashPage } from '../pages/splash/splash';
import { OrdersPage } from '../pages/orders/orders';
import { FilterByCategoryPage } from '../pages/filterByCategory/filterByCategory';
import { HelpBooking } from '../pages/helpBooking/helpBooking';
import { HelpOpenTable } from '../pages/helpOpenTable/helpOpenTable';
import { HelpEatOnArrival } from '../pages/helpEatOnArrival/helpEatOnArrival';
import { ModalReceiptsPage } from '../pages/modalReceipts/modalReceipts';
import { ModalReceiptDetailsPage } from '../pages/modalReceiptDetails/modalReceiptDetails';
import { SettingsProvider } from '../providers/settings/settings';
import { ModalGuestsPage } from '../pages/modalGuests/modalGuests';
import { Network } from '@ionic-native/network/';
import { NetworkunavailablePage } from '../pages/networkunavailable/networkunavailable';
import { LandingPage } from '../pages/landing/landing';
import { LocationerrorPage } from '../pages/locationerror/locationerror';
import { LogProvider } from '../providers/log/log';
import { IoslocationerrorPage } from '../pages/ioslocationerror/ioslocationerror';
import { QrScannerPage } from '../pages/qrScanner/qrScanner';
import { GeneralProvider } from '../providers/API/general/general';
import { PhotosmodalPage } from '../pages/photosmodal/photosmodal';
import { HoursModalPage } from '../pages/hoursModal/hoursModal';
import { ExtrasPage } from '../pages/extras/extras';
import { ModalJoinTablePage } from '../pages/modalJoinTable/modalJoinTable';
import { ModalCancelledPage } from '../pages/modalCancelled/modalCancelled';
import { AddCouponPage } from '../pages/addCoupon/addCoupon';
import { PromoStoresPage } from '../pages/promoStores/promoStores';
import { SelectLocationPage } from '../pages/selectLocation/selectLocation';
import { PaymentResultPage } from '../pages/paymentResult/paymentResult';
// end import pages

import { NotificationUserAlert } from '../shared/notificationUserAlert/notificationUserAlert';
import { FcmProvider } from '../providers/fcm/fcm';
import { forgotPasswordPage } from '../pages/forgotPassword/forgotPassword';
import { ResetpasswordPage } from '../pages/resetpassword/resetpassword';
import { GeoPayProvider } from '../providers/geo-pay/geo-pay';
import { PayMercadoPagoPage } from '../pages/pay-mercado-pago/pay-mercado-pago';
import { PayGeoPayPage } from '../pages/pay-geo-pay/pay-geo-pay';
import { MercadoPagoProvider } from '../providers/mercado-pago/mercado-pago';
import { GeoPayAddCardPage } from '../pages/geo-pay-add-card/geo-pay-add-card';
import { MercadoPagoAddCardPage } from '../pages/mpCardAdd/mpCardAdd';
import { ModalShareReceiptPage } from '../pages/modal-share-receipt/modal-share-receipt';
import { Screenshot } from '@ionic-native/screenshot';
import { SocialSharing } from '@ionic-native/social-sharing';
import { Geolocation } from '@ionic-native/geolocation';
import { IntervalsProvider } from '../providers/intervals/intervals';
import { NetworkProvider } from '../providers/network/network';
import { Market } from '@ionic-native/market';
import { ModalPayForAllPage } from '../pages/modal-pay-for-all/modal-pay-for-all';
import { PageDebtCheckoutPage } from '../pages/pageDebtCheckout/pageDebtCheckout';
import { GooglePlus } from '@ionic-native/google-plus';
import { NewsProvider } from '../providers/news/news';
import { NewsmodalPage } from '../pages/newsmodal/newsmodal';
import { TermsAndConditions } from '../pages/termsAndConditions/termsAndConditions';
import { FirebaseAnalytics } from '@ionic-native/firebase-analytics';
import { AnalyticsProvider } from '../providers/analytics/analytics';
import { AppRate } from '@ionic-native/app-rate';
import { ApprateProvider } from '../providers/apprate/apprate';
import { PrivacyPolicyPage } from '../pages/privacy-policy/privacy-policy';
import { NativeGeocoder } from '@ionic-native/native-geocoder';
import { RecommendedItemsComponent } from '../components/recommendedItems/recommendedItems';
import { PromosBannerComponent } from '../components/promosBanner/promosBanner';
import { EmptyListImgComponent } from '../components/emptyListImg/emptyListImg';
import { StoresListComponent } from '../components/storesList/storesList';
import { SkeletonBoxComponent } from '../components/skeleton/skeletonBox';
import { DeliSoftProvider } from '../providers/deliSoft/delisoft';
import { IcgSoftProvider } from '../providers/icg/icg';
import { PrintProvider } from '../providers/print/print';
import { PricesProvider } from '../providers/prices/prices';
import { CreditCardProvider } from '../providers/creditCards/creditCards';
import { firebaseConfig } from '../providers/constants';
import { UserCreditsProvider } from '../providers/userCredits/userCredits';
import { CreditPage } from '../pages/credit/credit';
import { ModalSelectDatePage } from '../pages/modal-select-date/modal-select-date';
import { StorageProvider } from '../providers/storage/storage';
import { ErrorNetworkPage } from '../pages/error-network/error-network';
import { ModalRecommendedPage } from '../pages/modal-recommended/modal-recommended';
import { SearchPage } from '../pages/search/search';
import { MyCardsPage } from '../pages/my-cards/my-cards';
import { BinesProvider } from '../providers/bines/bines';


@NgModule({
  declarations: [
    SendCodePhonePage,
    MyApp,
    AboutPage,
    forgotPasswordPage,
    QrScannerPage,
    CartPage,
    SelectBookingPage,
    NetworkunavailablePage,
    BookingCreationPage,
    BookingCreationLandingPage,
    CloseTableCheckoutPage,
    StoreMapPage,
    CategoriesPage,
    PayTACheckoutPage,
    ChatDetailPage,
    ChatsPage,
    ResetpasswordPage,
    FiltersPage,
    MapPage,
    HomePage,
    HelpPage,
    PromotionmodalPage,
    PrivacyPolicyPage,
    LocationerrorPage,
    IoslocationerrorPage,
    HelpTakeAwayPage,
    ModalShareReceiptPage,
    HelpEatOnArrival,
    HomeSelectorPage,
    ItemPage,
    LoginPage,
    LoginWithMailPage,
    OfferPage,
    RegisterPage,
    ReviewStorePage,
    SettingPage,
    ShareAppPage,
    ShareTablePage,
    SplashPage,
    HelpBooking,
    PhotosmodalPage,
    HelpOpenTable,
    ModalReceiptsPage,
    ModalReceiptDetailsPage,
    OrdersPage,
    NewsmodalPage,
    FilterByCategoryPage,
    TableOpeningLandingPage,
    ModalGuestsPage,
    LandingPage,
    NotificationUserAlert,
    CardsPage,
    HoursModalPage,
    ExtrasPage,
    ModalJoinTablePage,
    ModalCancelledPage,
    AddCouponPage,
    PayMercadoPagoPage,
    PayGeoPayPage,
    GeoPayAddCardPage,
    MercadoPagoAddCardPage,
    ModalPayForAllPage,
    ModalSelectDatePage,
    PageDebtCheckoutPage,
    TermsAndConditions,
    RecommendedItemsComponent,
    PromosBannerComponent,
    EmptyListImgComponent,
    StoresListComponent,
    SkeletonBoxComponent,
    PromoStoresPage,
    SelectLocationPage,
    PaymentResultPage,
    CreditPage,
    ErrorNetworkPage,
    ModalRecommendedPage,
    SearchPage,
    MyCardsPage,
  ],
  imports: [
    HttpModule,
    HttpClientModule,
    IonicImageViewerModule,
    FormsModule,
    BrowserModule,
    IonicModule.forRoot(MyApp, {
      backButtonText: '',
      backButtonIcon: 'ios-arrow-back',
      iconMode: 'md',
      swipeBackEnabled: false,
      scrollAssist: false,
      autoFocusAssist: false,
      navExitApp: false,
    }),
    AngularFireModule.initializeApp(firebaseConfig),
    AngularFirestoreModule, // imports firebase/firestore, only needed for database features
    AngularFireAuthModule,
    MultiPickerModule,
    NgxQRCodeModule,
    CalendarModule,
    ReactiveFormsModule,
    BrMaskerModule,
    HttpClientModule,
    // CardModule,
    IonicStorageModule.forRoot({
      name: '__menoo',
      driverOrder: ['sqlite', 'indexeddb', 'websql', 'localstorage'],
    }),
    newDesignModule,
    // CloudModule.forRoot(cloudSettings)
  ],
  bootstrap: [IonicApp],
  entryComponents: [
    SendCodePhonePage,
    MyApp,
    AboutPage,
    QrScannerPage,
    NetworkunavailablePage,
    CartPage,
    forgotPasswordPage,
    ResetpasswordPage,
    SelectBookingPage,
    NewsmodalPage,
    BookingCreationPage,
    BookingCreationLandingPage,
    PromotionmodalPage,
    StoreMapPage,
    CategoriesPage,
    PayTACheckoutPage,
    FiltersPage,
    CloseTableCheckoutPage,
    ChatDetailPage,
    ChatsPage,
    MapPage,
    HelpPage,
    HelpTakeAwayPage,
    HomePage,
    HomeSelectorPage,
    ItemPage,
    LoginPage,
    LoginWithMailPage,
    OfferPage,
    RegisterPage,
    ReviewStorePage,
    SettingPage,
    PhotosmodalPage,
    ModalShareReceiptPage,
    PrivacyPolicyPage,
    ShareAppPage,
    ShareTablePage,
    SplashPage,
    HelpBooking,
    HelpEatOnArrival,
    HelpOpenTable,
    OrdersPage,
    FilterByCategoryPage,
    TableOpeningLandingPage,
    ModalReceiptsPage,
    ModalReceiptDetailsPage,
    ModalGuestsPage,
    ModalSelectDatePage,
    LandingPage,
    IoslocationerrorPage,
    LocationerrorPage,
    CardsPage,
    HoursModalPage,
    ExtrasPage,
    ModalJoinTablePage,
    ModalCancelledPage,
    AddCouponPage,
    PayMercadoPagoPage,
    PayGeoPayPage,
    GeoPayAddCardPage,
    MercadoPagoAddCardPage,
    ModalPayForAllPage,
    PageDebtCheckoutPage,
    TermsAndConditions,
    RecommendedItemsComponent,
    PromosBannerComponent,
    EmptyListImgComponent,
    StoresListComponent,
    SkeletonBoxComponent,
    PromoStoresPage,
    SelectLocationPage,
    PaymentResultPage,
    CreditPage,
    ErrorNetworkPage,
    ModalRecommendedPage,
    SearchPage,
    MyCardsPage,
  ],
  providers: [
    LocationAccuracy,
    StatusBar,
    NativeGeocoder,
    Diagnostic,
    PhotoViewer,
    SplashScreen,
    FirebaseAnalytics,
    Device,
    Network,
    Geolocation,
    SocialSharing,
    MobileAccessibility,
    NewCategoryProvider,
    CategoryProvider,
    Keyboard,
    Market,
    AppRate,
    Screenshot,
    CategoryStoreProvider,
    ItemProvider,
    OrderProvider,
    BookingProvider,
    OfferCuponProvider,
    TableProvider,
    MessagingProvider,
    StoreProvider,
    CartProvider,
    TakeAwayOpeningProvider,
    UserProvider,
    LoadingProvider,
    CartProvider,
    NotificationProvider,
    ChatProvider,
    NotificationUserProvider,
    CommonCodeProvider,
    WheelSelector,
    Push,
    Firebase,
    SettingsProvider,
    ApiStoreProvider,
    LogProvider,
    GeneralProvider,
    InAppBrowser,
    AdminNotificationBadgesProvider,
    FcmProvider,
    SwalProvider,
    SRIntegrationProvider,
    GeoPayProvider,
    MercadoPagoProvider,
    PaymentProvider,
    IntervalsProvider,
    NetworkProvider,
    GooglePlus,
    NewsProvider,
    AnalyticsProvider,
    ApprateProvider,
    QRScanner,
    LaunchNavigator,
    DeliSoftProvider,
    IcgSoftProvider,
    PrintProvider,
    PricesProvider,
    CreditCardProvider,
    UserCreditsProvider,
    StorageProvider,
    BinesProvider,
    /* import services */
  ],
})
export class AppModule {}
