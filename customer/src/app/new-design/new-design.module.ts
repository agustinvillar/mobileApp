import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from 'ionic-angular';

import { ImgButtonComponent } from '../../components/new-design/buttons/img-button/img-button';
import { ItemCardComponent } from '../../components/new-design/items/item-card/item-card';
import { ResizableImageComponent } from '../../components/new-design/imgs/resizableImage/resizableImage';
import { HorizontalListComponent } from '../../components/new-design/lists/horizontal-list/horizontal-list';

import { DatePipe } from '../../pipes/date/date';
import { TrimStringPipe } from '../../pipes/string/trimString';
import { TableNumberPipe } from '../../pipes/table/tableNumber';
import { RoundNumberPipe } from '../../pipes/number/roundNumber';
import { UpperCaseFirstPipe } from '../../pipes/string/uppercaseFirst';

@NgModule({
  declarations: [ 
    ImgButtonComponent, 
    ItemCardComponent, 
    HorizontalListComponent,
    ResizableImageComponent,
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
    DatePipe, 
		TableNumberPipe, 
		TrimStringPipe, 
		RoundNumberPipe,
		UpperCaseFirstPipe
  ]
})

export class newDesignModule { }