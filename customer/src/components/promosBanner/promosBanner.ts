import { Component } from '@angular/core';
import { PROMO_BANNER_IMG, PROMO_TEXT_IMG, PROMO_BUTTON_IMG  } from '../../providers/constants';

@Component({
  selector: 'promosBanner',
  templateUrl: 'promosBanner.html'
})
export class PromosBannerComponent {
  readonly PROMO_BANNER_IMG = PROMO_BANNER_IMG;
  readonly PROMO_TEXT_IMG = PROMO_TEXT_IMG;
  readonly PROMO_BUTTON_IMG = PROMO_BUTTON_IMG;

  constructor() { }
}
