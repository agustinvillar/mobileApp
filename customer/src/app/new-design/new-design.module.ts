import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from 'ionic-angular';
import { ImgButtonComponent } from '../../components/new-design/buttons/img-button/img-button';
import { SquareImgButtonComponent } from '../../components/new-design/buttons/square-img-button/square-img-button';
import { SimpleChipComponent } from '../../components/new-design/chips/simple-chip/simple-chip';
import { ResizableImageComponent } from '../../components/new-design/imgs/resizableImage/resizableImage';
import { ItemCardComponent } from '../../components/new-design/items/item-card/item-card';
import { HorizontalListComponent } from '../../components/new-design/lists/horizontal-list/horizontal-list';
import { StoreCardComponent } from '../../components/new-design/stores/store-card/store-card';
import { DatePipe } from '../../pipes/date/date';
import { RoundNumberPipe } from '../../pipes/number/roundNumber';
import { TrimStringPipe } from '../../pipes/string/trimString';
import { UpperCaseFirstPipe } from '../../pipes/string/uppercaseFirst';
import { TableNumberPipe } from '../../pipes/table/tableNumber';



@NgModule({
  declarations: [ 
    ImgButtonComponent, 
    ItemCardComponent, 
    HorizontalListComponent,
    ResizableImageComponent,
    SimpleChipComponent,
    StoreCardComponent,
    SquareImgButtonComponent,

    DatePipe, 
		TableNumberPipe, 
		TrimStringPipe, 
		RoundNumberPipe,
		UpperCaseFirstPipe
  ],
  imports: [ CommonModule, IonicModule ],
  exports: [ 
    ImgButtonComponent, 
    ItemCardComponent,
    HorizontalListComponent,
    ResizableImageComponent,
    SimpleChipComponent,
    StoreCardComponent,
    SquareImgButtonComponent,

    DatePipe, 
		TableNumberPipe, 
		TrimStringPipe, 
		RoundNumberPipe,
		UpperCaseFirstPipe
  ]
})

export class newDesignModule { }