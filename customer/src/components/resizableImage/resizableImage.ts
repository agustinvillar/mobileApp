import { Component, Input } from '@angular/core';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';

@Component({
  selector: 'resizableImage',
  templateUrl: 'resizableImage.html'
})
export class ResizableImageComponent {
  @Input('src') imgUrl: string;
  @Input('size') size: number;
  @Input('folder') mainFolder: string = 'images';
  @Input('class') class: string = '';
  @Input('alt') alt: string = '';
  @Input('imageViewer') imageViewer: boolean = false;
  imageSrc: string = '';

  constructor(public commonCodeProvider: CommonCodeProvider) {}

  async ngOnInit() {
    this.imageSrc = await this.commonCodeProvider.getResizedImg(this.imgUrl, this.size);
  }

  handleImgError(ev) {
    let source = ev.srcElement;
    source.src = this.imgUrl;
  }
}
