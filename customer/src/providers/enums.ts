export enum orderType {
    TakeAway = "TakeAway",
    Reserva = "Reserva",
    Mesa = "Mesas",
    Mercado = 'Mercado',
}
export enum extraType {
    TakeAway = "TakeAway",
    Mesa = "Mesa"
}
export enum restoPushType {
    RESERVA = 'R',
    TAKEAWAY = 'T'
}
export enum couponType {
    TAKEAWAY = 'TA',
    TABLE = 'TO'
}
export enum bookingStatus {
    Aceptada = 'aceptada',
    Cancelada = 'cancelada',
    Caducada = 'caducada',
    Eliminada = 'eliminada',
    asistida = 'asistida'
}
export enum orderStatus {
    Pendiente = 'pendiente',
    Preparando = 'preparando',
    Servido = 'servido',
    Cancelado = 'cancelado',
    Aceptado = 'aceptado',
    Pronto = 'pronto',
    Reembolsado = 'reembolsado'
}
export enum cancelSource {
    customer = 'cliente',
    restaurant = 'restaurante',
    system = 'sistema',
    pending = 'pendiente'
}
export enum PaymentType {
    TARJETA = 'TARJETA',
    EFECTIVO = 'EFECTIVO',
    POS = 'POS'
}
export enum tipType {
    PERCENT = 'PERCENT',
    VALUE = 'VALUE'
}
export enum PaymentOrderType {
    TAKE_AWAY = 0,
    TABLE_OPENING = 1,
    DEUDA = 2,
    BOOKING = 3
}
export enum PaymentStatus {
    REFUNDED = 'REFUNDED'
}
export enum ConnectionStatus {
    Online,
    Offline
}
export enum SoundNotificationType {
    TABLE_OPENED = 'tableOpening',
    WAITER_CALLED = 'waiterCalled',
    NEW_ORDER = 'newOrder',
    CANCELED_ORDER = 'canceledOrder',
    PAYMENT_CONFIRMATION_NEEDED_CASH = 'paymentConfirmationNeededCash',
    PAYMENT_CONFIRMATION_NEEDED_POS = 'paymentConfirmationNeededPos',
    PAYMENT_RECIEVED = 'paymentReceived',
    NEW_BOOKING = 'newBooking',
    CANCELED_BOOKING = 'canceledBooking',
}
export enum UpdateType {
    ADD = 'ADD',
    CANCEL = 'CANCEL',
    REMOVE = 'REMOVE'
}
export enum StoreIntegration {
    NONE = "Ninguno",
    SOFTRESTORAN = "SoftRestaurant",
    DELISOFT_1 = "Delisoft 1",
    DELISOFT_2 = "Delisoft 2",
    ICG = "ICG",
}
export enum IntegrationICG {
    PRONTO = "PRONTO",
    MENOO = "MenooOnline"
}
export enum PrintEvents {
    TABLE_OPENED = 'TABLE_OPENED',
    TABLE_CLOSED = "TABLE_CLOSED",
    NEW_TABLE_ORDER = "NEW_TABLE_ORDER",
    NEW_BOOKING = "NEW_BOOKING",
    CANCELED_BOOKING = "CANCELED_BOOKING",
    NEW_TAKE_AWAY = "NEW_TAKE_AWAY",
    ORDER_CANCELLED = "ORDER_CANCELLED",
    REQUEST_PAYMENT = "REQUEST_PAYMENT",
    REPRINT_ORDER = "REPRINT_ORDER"
}
export enum PromoCards {
    MASTER_CARD = "MASTER CARD",
    VISA = "VISA",
    OCA = "OCA",
}
/**
 * Add name pages here
 */
export enum Views {
    ABOUT = 'AboutPage',
    ADD_COUPON = 'AddCouponPage',
    BOOKING_CREATION = 'BookingCreationPage',
    CATEGORIES = 'CategoriesPage',
    CARDS = 'CardsPage',
    CART = 'CartPage',
    CHAT = 'ChatPage',
    CHAT_DETAIL = 'ChatDetailPage',
    CHECKOUT_TABLE = 'CheckoutTablePage',
    CREDIT = 'CreditPage',
    EXTRAS = 'ExtrasPage',
    FILTER = 'FilterPage',
    FILTER_CATEGORY = 'FilterByCategoryPage',
    FORGOT_PASSWORD = 'ForgotPasswordPage',
    GEOPAY = 'GeoPayPage',
    HELP = 'HelpPage',
    HOME = 'HomePage',
    RESTAURANT = 'RestaurantPage',
    TAKE_AWAY = 'TakeAwayPage',
    MARKET = 'MarketPage',
    ONBOARDING = 'OnboardingPage',
    HOURS = 'HoursPage',
    ITEM = 'ItemPage',
    LANDING = 'LandingPage',
    LOGIN = 'LoginPage',
    LOGIN_WHIT_MAIL = 'LoginWithMailPage',
    MAP = 'MapPage',
    PAY_FOR_ALL = 'PayForAllPage',
    DETAIL_RECEIPT = 'DetailReceiptPage',
    MP_ADD_CARD = 'MPCardAddPage',
    NEWS = 'NewsmodalPage',
    COUPON = 'CouponPage',
    ORDERS_HISTORY = 'OrdersHistoryPage',
    CHECKOUT_DEBT = 'CheckoutDebtPage',
    MERCADO_PAGO = 'MercadoPagoPage',
    PAYMENT_RESULT = "PaymentResultPage",
    CHECKOUT_TA = 'CheckoutTAPage',
    PROMOTION_STORE = 'PromotionStorePage',
    PROMOTION = 'PromotionPage',
    QR_SCANNER = 'QrScannerPage',
    REGISTER = 'RegisterPage',
    RESET_PASSWORD = 'ResetPasswordPage',
    REVIEW_STORE = 'ReviewStorePage',
    MY_BOOKING = 'MyBookingPage',
    LOCATION = 'SelectLocationPage',
    SETTINGS = 'SettingsPage',
    SHARE_APP = 'ShareAppPage',
    SHARE_TABLE = 'ShareTablePage',
    STORE_MAP = 'StoreMapPage',
    TABLE_OPENING = 'TableOpeningLandingPage',
    SEND_CODE = 'SendCodePhonePage',
    MODAL_RECOMMENDED = 'ModalRecommendedPage',
    ERROR_NETWORK = 'ErrorNetworkPage',
    MY_CARD_PAGE = 'MyCardsPage'
}
/**
 * Add firebase events here
 */
export enum LogEvents {
    LOADED = "mn_app_loaded",
    SEARCH = "mn_searchResto",
    SEARCH_ITEM = "searchItem",
    SEARCH_BY_CAT = "mn_searchByCat",
    SHOW_FILTERS = 'mn_showFilters',
    OPEN_LIST_TABLE = "mn_openRestoOnListTable",
    OPEN_RESTO_LIST = "mn_openRestoOnList",
    OPEN_RESTO_LIST_BOOKING = 'mn_openRestoOnListBooking',
    OPEN_RESTO_LIST_MARKET = 'mn_openRestoOnListMarket',
    OPEN_RESTO_BY_RECOMENDATION = 'mn_openRestByRecommendation',
    ERROR_OPEN_RESTO_BY_RECOMENDATION = 'err_goToRecommendedStore',
    BOOKING_SELECTED = 'mn_bookingSelected',
    TA_SELECTED = 'mn_setTA',
    EAT_RESTAURANT_SELECTED = 'mn_eatInRestaurantSelected',
    SEE_RESTO_MAP = "mn_seeRestaurantsMap",
    OPEN_TABLE = "mn_openTable",
    JOIN_TABLE = "mn_joinTable",
    QR_SCAN = "mn_QRscan",
    ERROR_QR_CODE = 'err_badQRCode',
    ERROR_QR_SCAN = "err_QRCameraScan",
    NEW_ORDER = "mn_orderTable",
    SELECT_PRODUCT_TABLE = "mn_productSelectTable",
    ADD_DISH_TABLE = "mn_addDishTable",
    ADD_DISH_MARKET = "mn_addDishMarket",
    ORDER_DISH_TABLE = "mn_orderDishTable",
    SELECT_PROMO_BANNER = 'mn_payLessHome',
    SELECT_STORE_HOME = 'mn_selectDiscountRestoHome',
    SELECT_STORE_LISTS = 'mn_selectRestoDiscountList',
    SELECT_STORE_TA_HOME = 'mn_selectTARestoHome',
    SELECT_STORE_GO = 'mn_selectGoingOutRestoHome',
    RECOMENDED_OPT_TA = 'mn_selectTAOptionDiscountList',
    RECOMENDED_OPT_TABLE = 'mn_selectTableOptionDiscountList',
    RECOMENDED_OPT_TA_HOME = 'mn_selectTADOptionRestoHome',
    RECOMENDED_OPT_TABLE_HOME = 'mn_selectTableDOptionRestoHome',
    SHARE_TABLE = 'mn_shareTable',
    ORDER_TABLE = 'mn_orderTable',
    VIEW_ORDER_TABLE = 'mn_ViewOrderTable',
    NOT_TIP = 'mn_noTipTable',
    FIVE_TIP = 'mn_fiveTipTable',
    TEN_TIP = 'mn_tenTipTable',
    AMOUNT_TIP = 'mn_amountTipTable',
    PAY_FORL_ALL = 'mn_payAllOrderTable',
    OK_PAY_FORL_ALL = 'mn_okPayAllOrderTable',
    PAY_MY_ACCOUNT = 'mn_payMyOrderTable',
    SELECT_PRODUCT_TA = "mn_productSelectTA",
    ADD_DISH_TA = 'mn_addDishTA',
    OPEN_LIST_TA = "mn_openRestoOnListTakeAway",
    SELECT_COUPON_TA = "mn_selectCouponTA",
    SELECT_COUPON_MARKET = "mn_selectCouponMarket",
    ADD_COUPON_TA = "mn_addCouponTA",
    ADD_COUPON_MARKET = "mn_addCouponMarket",
    REMOVE_COUPON_TA = 'mn_removeCouponTA',
    REMOVE_COUPON_MARKET = 'mn_removeCouponMarket',
    SELECT_CREDIT_CARD_TA = 'select_CardTA',
    SELECT_CREDIT_CARD_MARKET = 'select_CardMarket',
    ADD_CREDIT_TA = 'mn_addCreditTA',
    ADD_CREDIT_MARKET = 'mn_addCreditMarket',
    REMOVE_CREDIT_TA = 'mn_removeCreditTA',
    REMOVE_CREDIT_MARKET = 'mn_removeCreditMarket',
    ERROR_ADD_COUPON_TA = 'err_addCouponTA',
    SUCCESS_COUPON_TA = 'mn_couponSuccessTA',
    ERROR_REMOVE_COUPON_TA = 'err_unsetPromoCodeTA',
    ADD_CREDIT_CARD_TA = "mn_addCardTA",
    ADD_CREDIT_CARD_MARKET = "mn_addCardMarket",
    ERROR_DELETE_CREDIT_CARD_TA = 'deleteCardTA',
    DELETE_CREDIT_CARD_TA = 'deleteCardTA',
    DELETE_CREDIT_CARD_MARKET = 'deleteCardMarket',
    ERROR_GET_DISCOUNTS_TA = 'err_getDiscountsTA',
    ERROR_REVERT_USED_COUPON_TA = 'err_revertUsedCouponTA',
    ERROR_CHECK_USED_COUPON_TA = 'err_revertUsedCouponTA',
    ADD_NEW_PRODUCT_TA = 'mn_AddAdditionalDishTA',
    SELECT_RESTO_MARKET = 'mn_selectRestoMarket',
    PURCHASE_SUCCESS_TA = 'mn_purchaseSucceedTA',
    PURCHASE_SUCCESS_MARKET = 'mn_purchaseSucceedMarket',
    ADD_NEW_PRODUCT_MARKET = 'mn_AddAdditionalDishMarket',
    CONFIRM_COUPON_TA = "mn_confirmCouponCodeTA",
    CONFIRM_ORDER_TA = "mn_TAorderConfirm",
    SUCCESS_PAY_COUPON_TA = 'mn_TASuccessPayCoupon',
    CONFIRM_PAYMENT_TA = "mn_confirmPaymentTA",
    DECLINE_COUPON_TA = 'mn_TADeclinedPayCoupon',
    BACK_TA = "mn_TAorderBack",
    BACK_MARKET = "mn_MarketorderBack",
    PAYMENT_TA = "mn_askForPaymentTA",
    ERROR_COMPLETE_TA = 'err_completeTA',
    PAY_TA = "mn_payTA",
    PAY_MARKET = "mn_payMarket",
    PAY_TABLE = 'mn_finalPaymentTable',
    ENTER_CVV_TA = 'mn_insertCvvTA',
    ENTER_CVV_MARKET = 'mn_insertCvvMarket',
    ENTER_CVV_TABLE = 'mn_insertCvvTable',
    FINAL_PAYMENT = 'mn_finalPaymentTable',
    PAYMENT_TABLE = "mn_askForPayment",
    BACK_TABLE = "mn_orderBack",
    DECLINE_COUPON_BK = 'mn_bookingDeclinedPayCoupon',
    ADD_NEW_PRODUCT_TABLE = 'mn_AddAdditionalDishTable',
    CONFIRM_PAYMENT_MARKET = "mn_MarketorderConfirm",
    CONFIRM_PREORDER = 'mn_confirmPreOrderBooking',
    CONFIRM_PAYMENT_TABLE = 'mn_confirmPaymentTable',
    SELECT_CREDIT_CARD = 'select_Card',
    ADD_CREDIT_CARD_TABLE = "mn_addCardTable",
    SELECT_COUPON = "mn_selectCoupon",
    SUCCESS_COUPON = 'mn_couponSuccess',
    ADD_COUPON = "mn_addCoupon",
    RATESTAY = 'mn_rateStay',
    PAYMENT_WHIT_COUPON = 'mn_SuccessPayCoupon',
    PAYMENT_MERCADOPAGO = 'mn_mercadopago_pay',
    OPEN_MERCADOPAGO = 'mn_open_mercadopago',
    ENTER_COUPON = "mn_addCouponCode",
    FINISH_ORDER = "mn_finishOrder",
    FINISH_PAYMENT_COUPON_BK = "mn_bookingFinishPaymentCoupon",
    FINISH_PAYMENT_COUPON_TA = "mn_TAFinishPaymentCoupon",
    FINISH_PAYMENT_CARD_TABLE = 'mn_tableFinishPaymentCard',
    SUCCESS_PAY_COUPON_BK = 'mn_bookingSuccessPayCoupon',
    SUCCESS_PAY_COUPON = 'mn_SuccessPayCoupon',
    ERROR_PAY_COUPON = 'err_payWithCoupon',
    ERROR_ZEROPAYMENT = 'err_zeroPaymentErrorCloseTable',
    SUCCESS_PURCHASE = "mn_purchase",
    REJECTED_PAYMENT_TABLE = "mn_rejectedPaymentTable",
    REJECTED_PAYMENT_TA = "mn_rejectedPaymentTA",
    REJECTED_PAYMENT_MARKET = "mn_rejectedPaymentMarket",

    ANOTHER_CREDIT_CARD = "mn_tryAnotherCreditCard",
    BACK_HOME = "mn_backToHome",
    ERROR_AUTHENTICATE = 'err_tryToAuthenticate',
    ERROR_FIRST_LOAD = 'err_firstLoad',
    ERROR_SET_LOCATION = 'err_setUserLocation',
    ERROR_LOAD_CUSTOM_MENU = 'err_loadCustomMenu',
    ERROR_GET_CARDS = 'err_getCards',
    ERROR_GET_CARDS_GEOPAY = 'err_getClientCardsGP',
    ERROR_ADD_CREDIT_CARD_MP = 'err_MPSaveCard',
    ERROR_ADD_COUPON = 'err_addCoupon',
    REMOVE_COUPON = 'mn_removeCoupon',
    ADD_CREDIT = 'mn_addCredit',
    REMOVE_CREDIT = 'mn_removeCredit',
    ERROR_REMOVE_COUPON = 'err_unsetPromoCode',
    ERROR_API_COUPON = 'err_APIupdateCoupon',
    ERROR_API_GEOPAY = 'err_APIGP',
    ERROR_TABLE_OPENING = 'err_enteringTableOpening',
    ERROR_TABLE_COUPON = 'err_enteringTableOpening',
    ERROR_LOGIN = 'err_login',
    ERROR_BUY = 'err_buy',
    ERROR_PAY_FOR_ALL = 'err_payForAll',
    ERROR_SEND_DELISOFT = 'err_sendOrderDelisoft',
    ERROR_SEND_ICG = 'err_sendOrderICG',
    ERROR_UPLOAD_PHOTO = 'err_uploadUserPhoto',
    ERROR_CALCULATE_TOTAL = 'err_calculateTotal',
    ERROR_HOME_RECOMMENDATED = 'err_APIgetHomeRecommended',
    ERROR_STORE_RECOMMENDATED = 'err_APIgetStoreRecommended',
    ERROR_GO_STORE_RECOMMENDED = 'err_goToStoreByRecommended',
    ERROR_SAVE_CHANGES = 'err_saveChange',
    ERROR_DELETE_CREDIT_CARD = 'deleteCard',
    ERROR_ENTER_TABLE_OPENING = 'err_enteringTableOpening',
    ERROR_POSITION_STORE_MAP = 'err_getUserPositionStoreMap',
    ERROR_ADD_ORDER_FAMILY = 'err_addOrderFamily',
    ERROR_API = 'err_API',
    ERROR_ORDER_REFOUND = 'err_refundOrder',
    ERROR_CODE_TO_FAMILY = 'err_addCodeToFamily',
    ERROR_SHARE_RECEIPT = 'err_shareReceipt',
    ERROR_SHARE_BY_MAIL = 'err_shareAppViaEmai',
    ERROR_SHARE_BY_INSTAGRAM = 'err_shareAppViaInstragram',
    ERROR_SHARE_BY_PICKER = 'err_shareAppViaPicker',
    ERROR_SHARE_BY_TWITTER = 'err_shareAppViaTwitter',
    ERROR_CONFIRM_ORDER = 'mn_confirmTableOrder',
    ERROR_ADD_EXTRA_TABLE = 'err_addExtraOnTable',
    ERROR_RESET_PASSWORD = 'err_resetPassword',
    ERROR_DISPLAY_RATING_PAGE = 'mn_displayRatingPage',
    ERROR_PAYMENT_MERCADO_PAGO = 'mn_paymentErrorMP',
    ERROR_PAYMENT_GEOPAY = 'err_paymentErrorGeoPay',
    ERROR_JOIN_BOKING = 'err_joinBooking',
    ERROR_SHAREBOOKING = 'err_shareBooking',
    ERROR_REGISTER = 'err_register',
    ERROR_ADD_ITEM = 'err_addItemToCart',
    ERROR_LOGIN_WITH_MAIL = 'err_loginWithEmail',
    ERROR_CALCULATE_DAY = 'err_calculateOpenDays',
    ERROR_GET_CURRENT_POSITION = 'err_getCurrentPositionMap',
    ERROR_GET_STORE_JOIN_TABLE = 'err_getStoreJoinTable',
    ERROR_GET_USER_CURRENT_POSITION = 'err_getUserCurrentPosition',
    ERROR_REVERT_USED_COUPON = 'err_revertUsedCoupon',
    ERROR_CHECK_USED_COUPON = 'err_revertUsedCoupon',
    ERROR_GET_DISCOUNTS = 'err_getDiscounts',
    ERROR_CALCULTATE_TOTAL_PAY = 'err_calculateTotalToPay',
    ERROR_CLOSE_TABLE_VALIDATION = 'err_closeTableValidation',
    CREATE_BOOKING = 'mn_bookingStep1_createBooking',
    DELETE_CREDIT_CARD = 'deleteCard',
    SAVE_CHANGES = 'err_saveChange',
    CANCELBOOKING = 'cancelBooking',
    ERROR_CLOSE_TABLE = "err_closeTableDebtCheckout",
    ERROR_CALCULATE_DISTANCE = "err_calculateDistance",
    ACCEPT_TERMS = 'mn_acceptTermsAndConditions',
    SEE_TERMS = 'mn_seeTermsAndConditions',
    SEE_POLICY = 'mn_seePolicyPrivacy',
    CANCEL_CONFIRM_BOOKING = 'mn_cancelConfirmBooking',
    BOOKING_STEP = 'bookingStepPreOrder',
    BOOKING_STEP2 = 'mn_bookingStep2_checkBeforeSaveBooking',
    BOOKING_STEP3 = 'mn_bookingStep3_confirmBooking',
    LOGIN = 'mn_login',
    MENU_OPTION = 'mn_menuOption_',
    PUSH_CANCEL = 'mn_cancelledOrderTA',
    CLOSED_ONLINE = 'mn_closedTableOnline',
    CLOSED_POS = 'mn_closedTablePos',
    CLOSED_CASH = 'mn_closedTableCash',
    SELECT_PAY_CASH = 'mn_payOptionCashTable',
    SELECT_PAY_POS = 'mn_payOptionPosTable',
    SELECT_PAY_ONLINE = 'mn_payOptionCardOnlineTable',
    REGISTER = 'mn_register',
    CONTINUE_LOGIN = 'mn_nextContinueLogin',
    LOGIN_APPLE = 'mn_continueApple',
    LOGIN_FB = 'mn_continueFacebook',
    LOGIN_GOOGLE = 'mn_continueGoogle',
    OPEN_MARKET_PAGE = 'mn_openMarketPage',
    SELECT_PRODUCT_MARKET = "mn_productSelectMarket",

}
/**
 * Local key Storages
 */
export enum Locals {
    CREDIT_CARDS = 'card_credits',
    CREDIT_CARDS_MP = 'card_credits_MP',
    CREDIT_CARDS_GEO = 'card_credits_GEO',
    SWAL_CUTLERY = 'swal_charge_cutlery',
    ADD_CARD = 'add_card',
    IMAGES = 'images'
}
/**
 * Name of payment methods
 */
export enum methodName {
    TARJETA = 'Tarjeta de Crédito',
    ONLINE = 'Pago Online'
}

/**
 * Define type card
 */
export enum typeCard {
    CREDIT = 'credit',
    DEBIT = 'debit'
}