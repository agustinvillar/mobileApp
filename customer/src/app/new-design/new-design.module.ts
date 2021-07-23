import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from 'ionic-angular';

import { HorizontalListComponent } from '../../components/new-design/lists/horizontal-list/horizontal-list';
import { ImgButtonComponent } from '../../components/new-design/buttons/img-button/img-button';
import { ItemCardComponent } from '../../components/new-design/items/item-card/item-card';
import { QuantityButtonComponent } from '../../components/new-design/buttons/quantity-button/quantity-button';
import { ResizableImageComponent } from '../../components/new-design/imgs/resizableImage/resizableImage';
import { SimpleChipComponent } from '../../components/new-design/chips/simple-chip/simple-chip';
import { StoreCardComponent } from '../../components/new-design/stores/store-card/store-card';
import { SquareImgButtonComponent } from '../../components/new-design/buttons/square-img-button/square-img-button';

import { DatePipe } from '../../pipes/date/date';
import { RoundNumberPipe } from '../../pipes/number/roundNumber';
import { TableNumberPipe } from '../../pipes/table/tableNumber';
import { TrimStringPipe } from '../../pipes/string/trimString';
import { UpperCaseFirstPipe } from '../../pipes/string/uppercaseFirst';

@NgModule({
  declarations: [
    ImgButtonComponent,
    ItemCardComponent,
    HorizontalListComponent,
    QuantityButtonComponent,
    ResizableImageComponent,
    SimpleChipComponent,
    StoreCardComponent,
    SquareImgButtonComponent,

    DatePipe,
    TableNumberPipe,
    TrimStringPipe,
    RoundNumberPipe,
    UpperCaseFirstPipe,
  ],
  imports: [CommonModule, IonicModule],
  exports: [
    ImgButtonComponent,
    ItemCardComponent,
    HorizontalListComponent,
    QuantityButtonComponent,
    ResizableImageComponent,
    SimpleChipComponent,
    StoreCardComponent,
    SquareImgButtonComponent,

    DatePipe,
    TableNumberPipe,
    TrimStringPipe,
    RoundNumberPipe,
    UpperCaseFirstPipe,
  ],
})
export class newDesignModule {}
