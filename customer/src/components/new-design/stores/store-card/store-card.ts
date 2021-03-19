import { Component, EventEmitter, Input, Output } from '@angular/core';

import { DEFAULT_IMG_PLACEHOLDER } from '../../../../providers/constants';
import { CommonCodeProvider } from '../../../../providers/commonCode/commonCode';
import { Store } from '../../../../models/store';

@Component({
  selector: 'store-card',
  templateUrl: 'store-card.html'
})
export class StoreCardComponent {  
  readonly DEFAULT_IMG_PLACEHOLDER = DEFAULT_IMG_PLACEHOLDER;
  readonly STORE_PHOTOS_SIZE: number = 1400;

  @Input('store') store: Store;
  @Output() storeClicked = new EventEmitter<Store>();

  constructor(private commonCodeProvider: CommonCodeProvider) {}

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }

  ngOnInit() {
    this.getResizedPhoto();
  }

  emit() {
    this.storeClicked.emit(this.store);
  }

  async getResizedPhoto() {
    console.log(this.store)
    if (this.store && this.store.photos && this.store.photos.length) {
      console.log(this.store.photos)
      this.store.resizedPhotos = [];
      const photo = this.store.photos[0];
      const resizedPhoto = await this.commonCodeProvider.getResizedImg(photo, this.STORE_PHOTOS_SIZE);
      this.store.resizedPhotos.push({ resized: resizedPhoto, original: photo });
      console.log(this.store.resizedPhotos)
    }
  }
}
