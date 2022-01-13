import { CategoryStore } from './categoryStore';
import { StoreFeedback } from './storeFeedback';
import { Table } from './table';
import { Extra } from './extra';
import { CustomDate } from './customDate';
import { DaySchedule } from './daySchedule';
import { Promotions } from './promotions';
import { Market } from './market';
import { OfferCupon } from './offerCupon';
import { Cities } from './cities';
import { Locality } from './locality';
import { GiftedProduct } from './giftedProduct';
import { CategoryPromotions } from './categoryPromotions';
import { Credits } from './credits';

export enum PAYMENT_PROVIDER {
  NONE = 0,
  MERCADO_PAGO = 1,
  GEOPAY = 2,
}

export class Store {
  acceptedCards?: Array<string>;
  address?: string;
  availability?: boolean;
  bookingGuestQty?: number;
  maxUsQty?: number;
  canIopen?: boolean;
  cardDiscounts?: any;
  categoryStore?: Array<CategoryStore>;
  changedCardDiscountPercent?: string;
  city?: Cities;
  closedDay?: string;
  closedDays?: Array<CustomDate>;
  commentNumber?: number;
  costPerPerson?: number;
  cutlery?: boolean;
  culteryPrice?: number;
  daysSchedule?: Array<DaySchedule>;
  disableBookings?: boolean;
  distanceFromUser?: any;
  extras?: Array<Extra>;
  facebook?: string;
  facebookId?: number;
  feedbackCount?: number;
  hasActivePromotions?: boolean;
  hasAvailability?: boolean;
  highestDiscount?: any;
  generalPromotion?: GeneralPromotion;
  id?: string;
  inProduction?: boolean;
  inProductionAt?: string;
  instagram?: string;
  isActive?: boolean;
  isBlocked?: boolean;
  isCeliac?: boolean;
  isDiabetic?: boolean;
  isEditing?: boolean;
  isFav?: boolean;
  isHyperTense?: boolean;
  isResto?: boolean;
  isTakeAway?: boolean;
  itemCount?: number;
  lat?: number;
  locality?: Locality;
  logoImage?: string;
  long?: number;
  moodInPlace?: string[];
  name?: string;
  neighborhood?: any;
  openTableMargin?: number;
  payMethods?: Array<string>;
  phone?: string;
  photo?: string;
  photos?: Array<string>;
  resizedPhotos?: Array<any>;
  price?: number;
  promotions?: Array<Promotions>;
  availableCredits?: boolean=false;
  activePromotion?: CategoryPromotions;
  publicInPlace?: string;
  rating?: any;
  showDifferentCardDiscount?: boolean;
  softIntegrated?: boolean;
  softName?: string;
  softId?: string;
  softCutleryId?: string;
  softFeeId?: string;
  speciality?: string;
  stay?: number;
  storeFeedbacks?: Array<StoreFeedback>;
  tableOfFourQty?: number;
  tableOfTwoQty?: number;
  tables?: Array<Table>;
  takeAwayBeforeClose?: number;
  takeAwayMargin?: number;
  twitter?: string;
  webPageLink?: string;
  confirmationCashOpenings?: Array<any>;
  merchantId?: string;
  paymentProvider?: PAYMENT_PROVIDER;
  isLoaded?: boolean;
  isMarket?: boolean;
  market?: Market;
  takeAwayQR?: string;
  takeAwayCode?: string;
  IMMAuthorization?: string;
  createdAt?: string;
  class?: string;
  offerCupons?: Array<OfferCupon>;
  activeCoupon?: OfferCupon;
  credits?: Credits[];
  activeCredit?: Credits;
  artisticCutleryFlag?: boolean;
  artisticCutlery?: number;
  closedDaysCalendar?: Array<any>;
  marketAskTableNumber?: boolean;
  collapseCategories?: boolean;
  giftedProducts?: Array<GiftedProduct>;
  activeGift?: any;
  isNew?: boolean;
  services?: string[];
  automaticTableAssignment?: boolean;
  notShowPriceBooking?: boolean;
  description?: string;
  testingStore?: boolean

  constructor() {}
}
export class GeneralPromotion {
  id: string;
  activated: boolean;
  dateFrom: string;
  dateTo: string;
  discount: string;
  market?: boolean;
  table?: boolean;
  takeAway?: boolean;
}
