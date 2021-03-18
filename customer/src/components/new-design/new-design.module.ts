import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from 'ionic-angular';

import { ImgButtonComponent } from './buttons/img-button/img-button';
import { ItemCardComponent } from './items/item-card/item-card';
import { ResizableImageComponent } from './imgs/resizableImage/resizableImage';
import { HorizontalListComponent } from './lists/horizontal-list/horizontal-list';

@NgModule({
  declarations: [ 
    ImgButtonComponent, 
    ItemCardComponent, 
    HorizontalListComponent,
    ResizableImageComponent
  ],
  imports: [ CommonModule, IonicModule ],
  exports: [ 
    ImgButtonComponent, 
    ItemCardComponent,
    HorizontalListComponent,
    ResizableImageComponent
  ]
})

export class newDesignModule { }