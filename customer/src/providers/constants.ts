export const DEPLOY_VERSION = '1.0.1';

export let DEFAULT_AVATAR = 'assets/img/profile_image.svg';
export let DEFAULT_CAT_THUMB = 'assets/img/categories/defaultImage.png';
export let DEFAULT_ITEM_THUMB = 'assets/img/categories/defaultImage.png';
export let DEFAULT_STORE_LOGO = 'assets/img/ionic.png';
export let BOOKING_DEBT_AMOUNT = 150;
export let DENIED_ONCE = 'DENIED_ONCE';
export let DENIED_ALWAYS = 'DENIED_ALWAYS';
export let DENIED = 'DENIED';
export const RUT_LENGTH = 12;
export const ZERO_HOURS = '00:00';
export const TWENTY_THREE_FORTY_FIVE = '23:45';
export const TAKEAWAY_CANCEL_GRACE= 15;
export const TAKEAWAY_CANCEL_LIMIT = 30;
export const BOOKING_ORDER_CANCEL_LIMIT = 60;
export const TWENTY_FOUR = '24:00';
export const INTERVAL_MINUTES = 15;
export const SIXTY_MINUTES = 60;
export const KOMMUNICATE_APP_ID = '27273abc08727d1ac5850d038f4d6599e';
export const NOT_SHOW_STORE_BEYOND = 120; // 4 km
export const HTTP_RESPONSE_200 = 200;
export const HTTP_RESPONSE_500 = 500;
export const HTTP_RESPONSE_503 = 503;
export const HTTP_RESPONSE_400 = 400;
export const CATEGORY_ROUTE = "../assets/img/categories/";
export const DISTANCE_ERROR = 0.05;
//TOGGLE TESTING PRODUCTION
// export const API_URL = 'https://menooservices.xyz/';
// export const MERCADOPAGO_PUBLICKEY = 'APP_USR-50898020-5b28-405a-948a-5adc034c43bd';

//TOGGLE TO TESTING
export const API_URL = 'https://testing.menooservices.xyz/';
export const MERCADOPAGO_PUBLICKEY = 'TEST-70478729-a1d9-4f6f-9611-428397399b6d';
export let MOBILE_PAGES = {HOME_SELECTOR_PAGE: 'HomeSelectorPage', HOME_ICON: 'home_icon.svg', SETTING_PAGE: 'SettingPage', 
SETTING_ICON: 'profile_icon.svg', SELECT_BOOKING_PAGE: 'SelectBookingPage', SELECT_BOOKING_ICON: 'bookings_icon.svg', 
ORDERS_PAGE: 'OrdersPage', ORDERS_PAGE_ICON: 'history_icon.svg', OFFER_PAGE: 'OfferPage', OFFER_PAGE_ICON: 'coupons_icon.svg',
HELP_PAGE: 'HelpPage', HELP_PAGE_ICON: 'info_icon.svg', CONTACT_PAGE: 'ContactPage', CONTACT_PAGE_ICON: 'contact_us_icon.svg',
ABOUT_PAGE: 'AboutPage', CATEGORIES_PAGE: 'CategoriesPage', ADD_COUPON_PAGE: 'AddCouponPage', ADMINISTRATE_BOOK_PAGE: 'AdministratebookPage',
BOOKING_CREATION_PAGE: 'BookingCreationPage', BOOKING_CREATION_LANDING_PAGE: 'BookingCreationLandingPage',
BOOKING_OPENING_PAGE: 'BookingOpeningPage', CARDS_PAGE: 'CardsPage', CART_PAGE: 'CartPage', CHAT_DETAIL_PAGE: 'ChatDetailPage',
CHATS_PAGE: 'ChatsPage', CLOSE_TABLE_PAGE: 'CloseTablePage', CLOSE_TABLE_CHECKOUT_PAGE: 'CloseTableCheckoutPage',
ENTER_CODE_PAGE: 'EnterCodePage', EXTRAS_MODAL_PAGE: 'ExtrasModalPage', FAVORITE_PAGE: 'FavoritePage', 
FILTER_BY_CATEGORY_PAGE: 'FilterByCategoryPage', FILTERS_PAGE: 'FiltersPage', FORGOT_PASSWORD_PAGE: 'forgotPasswordPage', 
GEO_PAY_ADD_CARD_PAGE: 'GeoPayAddCardPage', HELP_BOOKING_PAGE: 'HelpBooking', HELP_EAT_ON_ARRIVAL_PAGE: 'HelpEatOnArrival', 
HELP_OPEN_TABLE_PAGE: 'HelpOpenTable', HELP_TAKE_AWAY_PAGE: 'HelpTakeAwayPage', HOME_PAGE: 'HomePage', HOURS_MODAL_PAGE: 'HoursModalPage',
IOS_LOCATION_ERROR_PAGE: 'IoslocationerrorPage', ITEM_PAGE: 'ItemPage', LANDING_PAGE: 'LandingPage', LOCATION_ERROR_PAGE: 'LocationerrorPage',
LOGIN_PAGE: 'LoginPage', LOGIN_WITH_MAIL_PAGE: 'LoginWithMailPage', MAP_PAGE: 'MapPage', MODAL_ORDER_PAGE: 'ModalOrderPage', 
MODAL_SHARE_RECEIPT_PAGE: 'ModalShareReceiptPage', MODAL_BOOK_ORDER_PAGE: 'ModalbookorderPage', MODAL_CANCELLED_PAGE: 'ModalCancelledPage', 
MODAL_FORGOT_PASSWORD_PAGE: 'ModalForgotPasswordPage', MODAL_GUESTS_PAGE: 'ModalGuestsPage', MODAL_JOIN_TABLE_PAGE: 'ModalJoinTablePage', 
MODAL_QR_PAGE: 'ModalqrPage', MODAL_RECEIPT_DETAILS_PAGE: 'ModalReceiptDetailsPage', MODAL_RECEIPTS_PAGE: 'ModalReceiptsPage', 
MERCADO_PAGO_ADD_CARD_PAGE: 'MercadoPagoAddCardPage', NETWORK_UNAVAILABLE_PAGE: 'NetworkunavailablePage', PAY_GEOPAY_PAGE: 'PayGeoPayPage', 
PAY_MERCADOPAGO_PAGE: 'PayMercadoPagoPage', PAY_TA_CHECKOUT_PAGE: 'PayTACheckoutPage', PHOTOS_MODAL_PAGE: 'PhotosmodalPage', 
PROMOTION_MODAL_PAGE: 'PromotionmodalPage', REGISTER_PAGE: 'RegisterPage', RESET_PASSWORD_PAGE: 'ResetpasswordPage', 
REVIEW_STORE_PAGE: 'ReviewStorePage', SHARE_APP_PAGE: 'ShareAppPage', SHARE_TABLE_PAGE: 'ShareTablePage', SPLASH_PAGE: 'SplashPage', 
STORE_MAP_PAGE: 'StoreMapPage', TABLE_OPENING_PAGE: 'TableOpeningPage', TABLE_OPENING_LANDING_PAGE: 'TableOpeningLandingPage'}

export let passRegex: RegExp = /^(?=.*[A-Z])(?=.*[a-z])\S{6,18}$/;
export let emailPattern : RegExp = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
export let namePattern : RegExp = /^(([a-zA-ZñÑáéíóúÁÉÍÓÚ]+)([ ]+)?)+$/;
export let phonePattern : RegExp = /^[0-9]+$/;
