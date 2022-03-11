
//RECORDAR CAMBIAR ESTA VARIABLE A 'PRODUCTION' CUANDO SE SUBA UNA NUEVA VERSION DE LA APP 
export let BUILD_TYPE = 'PRODUCTION';

//VERSIONS CHANGES
export const APP_VERSION = '1.8.1';

export const IMGS_FOLDER = 'assets/img';

export const MENOO_SOUND: string ='/assets/raw/sound.mp3';

export const UNDEFINED_PHOTO='https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/mesa-restaurante-porta.jpg?alt=media&token=17990de5-5b71-4b33-b861-87b5503a3577';

export let DEFAULT_AVATAR = `${IMGS_FOLDER}/profile_image.svg`;
export let DEFAULT_STORE_LOGO = `${IMGS_FOLDER}/ionic.png`;
export let DEFAULT_ITEM_THUMB = `${IMGS_FOLDER}/default-thumbnail.jpg`;
export let DEFAULT_CUSTOM_CAT_IMG = `${IMGS_FOLDER}/categories/plato_cubiertos.png`;
export let DEFAULT_IMG_PLACEHOLDER = `${IMGS_FOLDER}/categories/imagen_de_carga.png`;
export let SEMI_BORDER_BOX_IMG = `../${IMGS_FOLDER}/semi_border_box.svg`;
export let EXTRAS_BREAD_IMG = `${IMGS_FOLDER}/bread-img.png`;
export let PROMO_BANNER_IMG = `${IMGS_FOLDER}/promo-banner-2.png`;
export let PROMO_TEXT_IMG = `${IMGS_FOLDER}/promo-txt.svg`;
export let PROMO_TEXT_IMG_HOME = `${IMGS_FOLDER}/promo-txt-home.svg`;
export let PROMO_BANNER_IMG_HOME = `${IMGS_FOLDER}/promo-banner.png`;
export let PROMO_BUTTON_IMG = `${IMGS_FOLDER}/promo-button.svg`;
export let EMPTY_LIST_IMG = `${IMGS_FOLDER}/unavailabe_image.svg`;
export let PAYMENT_ACCEPTED_IMG = `${IMGS_FOLDER}/payments/payment_accepted.svg`;
export let PAYMENT_REJECTED_IMG = `${IMGS_FOLDER}/payments/payment_rejected.svg`;
export let PAYMENT_ACCEPTED_CASH_IMG = `${IMGS_FOLDER}/payments/payment_accepted_cash.svg`;
export let PAYMENT_REJECTED_CASH_IMG = `${IMGS_FOLDER}/payments/payment_rejected_cash.svg`;
export let PAYMENT_ACCEPTED_EMPTY_IMG = `${IMGS_FOLDER}/payments/payment_accepted_empty.svg`;
export const CATEGORY_ROUTE = `${IMGS_FOLDER}/categories/`;
export const CREDIT_CARD_ROUTE = `${IMGS_FOLDER}/cards/`;

export let RESIZED_IMG_FOLDER = 'resized';
export let ITEM_DESCRIPTION_LENGTH = 45;
export let BOOKING_DEBT_AMOUNT = 150;
export let DENIED_ONCE = 'DENIED_ONCE';
export let DENIED_ALWAYS = 'DENIED_ALWAYS';
export let DENIED = 'DENIED';
export let NOT_DETERMINED = 'NOT_DETERMINED';
export let TEST_MENOO_ID = 'sZjWkbPG5SrvGNtf6F8x';
export let CHRIST_REST_ID = 'zX08O1yujkMLa4e3ghXb';
export const RUT_LENGTH = 12;
export const ZERO_HOURS = '00:00';
export const TWENTY_THREE_FORTY_FIVE = '23:45';
export const TAKEAWAY_CANCEL_GRACE = 15;
export const TAKEAWAY_CANCEL_LIMIT = 30;
export const BOOKING_ORDER_CANCEL_LIMIT = 60;
export const NEW_STORE_LABEL_DAYS = 15;
export const TWENTY_FOUR = '24:00';
export const INTERVAL_MINUTES = 15;
export const INTERVAL_GEOLOCATION = 5000;
export const TIMEOUT_SESION_EXPIRED = 2000;
export const INTERVAL_ERROR_CONNECTION  = 1000;
export const SIXTY_MINUTES = 60;
export const BOOKING_MINUTES = 30;
export const KOMMUNICATE_APP_ID = '27273abc08727d1ac5850d038f4d6599e';
export const KOMMUNICATE_API_KEY = 'Rae2FipEnRki8roNi8Skpvba9l5V3HtT';
export const NOT_SHOW_STORE_BEYOND = 5; // 5 km
export const NOT_OPEN_TABLE_BEYOND = 0.1; // 100 mts
export const HTTP_RESPONSE_200 = 200;
export const HTTP_RESPONSE_500 = 500;
export const HTTP_RESPONSE_503 = 503;
export const HTTP_RESPONSE_400 = 400;
export const HTTP_RESPONSE_401 = 401;
export const DISTANCE_ERROR = 0.05;
export const RETRY_ACCOUNT_VERIFICATION = 10;
export const QR_ACTION_OPEN_TABLE = 1;
export const QR_ACTION_JOIN_TABLE = 2;
export const QR_ACTION_TAKE_AWAY_ON_DEMAND = 3;
export const QR_ACTION_MARKET_PLACE = 4;
export const QR_ACTION_BOOKING = 5;
export const ALPHA_NUMERIC_ALPHABET ='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const CITY_DEFAULT = 'Montevideo';
export const DEPARMENT_DEFAULT='Montevideo';
export const  DEFAULT_TIP = 10;
export const INTERVAL_SUSCRIBE_TABLE=2000;
export const NAVIGATION_TA=2;
export const VIEW_TYPE =3;
export const MENOO_DOWNLOAD_URL = 'https://www.menoo.com.uy/download.html?';
export const BOOKING_PROXIMITY_MIN_LIMIT = 15;
export const BOOKING_PROXIMITY_MAX_LIMIT = 30;
export const TERMS_AND_CONDITIONS_URL ='https://help.menoo.com.uy/article/Terminos-y-Condiciones';
export const PRIVACY_POLICY_URL ='https://help.menoo.com.uy/article/Pol%C3%ADtica-de-Privacidad';
export const WHITE ="#ffffff";
export const ORANGE ='#ffa07a';
/**
 * API url
 */
export const API_URL = BUILD_TYPE =='TESTING' ? 'https://testing.menooservices.com/' : 'https://menooservices.com/';

/**
 * Mercado pago config
 */
export const MERCADOPAGO_PUBLICKEY = BUILD_TYPE =='TESTING' ? 'TEST-70478729-a1d9-4f6f-9611-428397399b6d': 'APP_USR-50898020-5b28-405a-948a-5adc034c43bd';

export const GOOGLE_WEB_CLIENT_ID ='713407117701-er87gsirsc9qqem5ni7qh5lbgokg6b36.apps.googleusercontent.com';
export const GOOGLE_LOGIN_OPTIONS = {
  webClientId: GOOGLE_WEB_CLIENT_ID,
  offline: false,
};

export let passRegex: RegExp = /^(?=.*[A-Z])(?=.*[a-z])\S{6,18}$/;
export let emailPattern: RegExp =/^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
export let namePattern: RegExp = /^(([a-zA-ZñÑáéíóúÁÉÍÓÚ]+)([ ]+)?)+$/;
export let phonePattern: RegExp = /^[0-9]+$/;
export let MOBILE_PAGE_TITLES = {
  HOME_SELECTOR_TITLE: 'Inicio',
  SETTING_TITLE: 'Perfil y ajustes',
  MY_CREDIT_CARDS: 'Mis Tarjetas',
  SELECT_BOOKING_TITLE: 'Mis Reservas',
  ORDERS_TITLE: 'Historial de órdenes',
  OFFER_TITLE: 'Mis Cupones',
  DISCOUNTS: 'Descuentos',
  CREDIT_TITLE: 'Créditos menoo',
  HELP_TITLE: 'Preguntas frecuentes',
  CONTACT_TITLE: 'Contáctanos',
};


/**
 * Firebase config
 */
export const firebaseConfig = BUILD_TYPE =='TESTING' ? {
  apiKey: 'AIzaSyCr5efpQ1cIpJmFw1Yjx6j2Wrm61q85h-M',
  authDomain: 'menootest-9fa5a.firebaseapp.com',
  databaseURL: 'https://menootest-9fa5a.firebaseio.com',
  projectId: 'menootest-9fa5a',
  storageBucket: 'menootest-9fa5a.appspot.com',
  messagingSenderId: '152369353977',
  appId: '1:152369353977:web:713eecbc2f9db9786d3e28',
}: {
  apiKey: "AIzaSyDolanUYZSAV6r2sY0Uta4nCPihHyk0iFo",
  authDomain: "comemosya.firebaseapp.com",
  databaseURL: "https://comemosya.firebaseio.com",
  projectId: "comemosya",
  storageBucket: "comemosya.appspot.com",
  messagingSenderId: "713407117701"
};


export const ID_MARKET_GOOGLE='com.menoouy.menoouy';
export const ID_MARKET_IOS='com.ionicframework.morfiCustomer0ce86dae';
export const NAME_MARKET_GOOGLE='1483860480';

export const EXCLUDE_IMG = [
  '1595976926158-parpadelle',
  '1595340143685-FB_IMG_1590076299158',
  '1594409652941-123',
  '1595431960043-WhatsApp Image 2020-07-20 at 3.54.54 PM',
  '1595507288146-descarga',
  '1591127213747-descarga',
  '1593437227395-93375753_1123762517975762_1239989270609920000_o',
  '1595436680354-healthyway-Mathias-Martinez'
]

export const EMPTY = /\s/;

export const MENOO_MERCHANT_ID = BUILD_TYPE =='TESTING' ? 'MENOO_REST1_TEST':'MENOO_COMISIONES';
export const TIME_ZONE='America/Montevideo';
