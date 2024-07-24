import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { RotateLibService } from './service/rotate-lib.service';
import { SingleDocument } from '../interfaces/api-interface';

@Component({
  selector: 'lib-rotate-lib',
  template: './rotate-lib.component.html',
  styles: [],
})
export class RotateLibComponent
  implements OnInit, OnDestroy, AfterViewInit, OnChanges
{
  @ViewChild('pointer') readonly pointer!: ElementRef;
  @ViewChild('marker') readonly marker!: ElementRef;
  @ViewChild('range') readonly range!: ElementRef;
  @ViewChild('bubbleWrap') readonly bubbleWrap!: ElementRef;
  @ViewChild('main') readonly main!: ElementRef;
  @ViewChild('dashedBg') readonly dashedBg!: ElementRef;
  @ViewChild('mouseOverlay') readonly mouseOverlay!: ElementRef;
  @ViewChild('overlayContainer') readonly overlayContainer!: ElementRef;
  @ViewChild('numberDegree') readonly numberDegree!: ElementRef;

  @Input() singleDocument!: SingleDocument;

  pdfRotateService: RotateLibService = new RotateLibService();

  zoom = 1;
  ZOOM_SPEED = 0.1;

  hideElements = '';
  calc!: number;
  image!: string;
  title!: string;
  src!: string;
  currNo!: number;
  r: number = 0;
  degree: number = 0;
  prev: number = 0;
  next: number = 0;
  isDown: boolean = false;
  isLoaded: boolean = false;
  checked: boolean = false;

  constructor() {}
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['singleDocument'] && changes['singleDocument'].currentValue) {
      this.singleDocument = changes['singleDocument'].currentValue;
      this.updatePageNavigation();
    }
  }

  ngOnInit(): void {}

  ngAfterViewInit(): void {}

  updatePageInfo(): void {
    if (this.singleDocument !== undefined) {
      this.isLoaded = true;
      this.src = this.singleDocument.files[this.currNo - 1].fileUrl;
      this.title = this.singleDocument.files[this.currNo - 1].fileName;
      this.marker.nativeElement.src = this.src;
      this.checkAngle();
    }
  }

  updatePageNavigation(): void {
    if (this.currNo === 1) {
      this.prev = 0;
      this.next = 0;
    } else {
      this.prev = this.currNo - 1;
      this.next =
        this.currNo + 1 > this.singleDocument.files.length
          ? 0
          : this.currNo + 1;
    }
  }

  handleMouseEnter(): void {
    this.hideElements = 'block';
  }

  handleMouseMove(e: MouseEvent): void {
    this.calc = 190 / 2;

    const lensX = e.pageX - this.calc;
    const lensY = e.pageY - 150 / 2;
    const { offsetWidth: width, offsetHeight: height } =
      this.pointer.nativeElement;
    const { offsetX: relX, offsetY: relY } = e;

    const zoomX = Math.floor((relX / width) * 100);
    const zoomY = Math.floor((relY / height) * 100);

    let backPos = `calc(${zoomX}%) calc(${zoomY}%)`;
    const backgroundSize = `${width + 300}px ${height + 300}px`;

    this.degreeCalculation(this.r, zoomY, zoomX, backPos);

    this.mouseOverlay.nativeElement.style.left = `${lensX}px`;
    this.mouseOverlay.nativeElement.style.top = `${lensY}px`;
    this.mouseOverlay.nativeElement.style.backgroundSize = backgroundSize;
    this.mouseOverlay.nativeElement.style.backgroundPosition = backPos;
    this.mouseOverlay.nativeElement.style.transform = `rotate(${this.r}deg)`;
    this.marker.nativeElement.style.opacity = '0.7';
  }

  degreeCalculation(
    degrees_image: number,
    zoomY: number,
    zoomX: number,
    backPos: string
  ): void {
    if (degrees_image <= 90) {
      backPos = `${zoomY}% calc(100% - ${zoomX}%)`;
    } else if (degrees_image <= 180) {
      backPos = `calc(100% - ${zoomX}%) calc(100% - ${zoomY}%)`;
    } else if (degrees_image <= 270) {
      backPos = `calc(100% - ${zoomY}%) ${zoomX}%`;
    } else if (degrees_image <= 360) {
      backPos = `${zoomX}% ${zoomY}%`;
    }
  }

  handleMouseLeave(): void {
    this.hideElements = 'none';
  }

  handleMouseMoveRange(ev: Event): void {
    this.marker.nativeElement.style.opacity = '0.7';
    this.degree = this.range.nativeElement.value;
    this.r = this.degree;
    this.pointer.nativeElement.style.transform = `rotate(${this.r}deg)`;
  }

  handleInput(ev: InputEvent): void {
    const value = parseInt(this.numberDegree.nativeElement.value);
    if (isNaN(value) || value < -360 || value > 360) {
      this.numberDegree.nativeElement.value = '';
    }
    this.marker.nativeElement.style.opacity = '0.7';
    this.degree = this.numberDegree.nativeElement.value;
    this.r = this.degree;
    this.range.nativeElement.value = this.r;
    this.pointer.nativeElement.style.transform = `rotate(${this.r}deg)`;
  }

  handleOnChange(e: any): void {
    this.checked = e.target.checked;
  }

  onLoad(event: any): void {
    if (
      this.marker !== undefined &&
      this.marker.nativeElement.src !==
        'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
    ) {
      this.image = this.marker.nativeElement.src;
      this.mouseOverlay.nativeElement.style.backgroundImage = `url(${this.marker.nativeElement.src})`;
      this.isLoaded = false;
    } else {
      this.isLoaded = false;
      this.mouseOverlay.nativeElement.style.backgroundImage = `transparent`;
    }
  }

  onError(event: ErrorEvent): void {
    // this.isLoaded = false;
    this.mouseOverlay.nativeElement.style.backgroundImage = `transparent`;
  }

  rotateL(event: any): void {
    this.rotateImage(-90);
  }

  rotateR(event: any): void {
    this.rotateImage(90);
  }

  rotateImage(degrees: number): void {
    this.marker.nativeElement.style.opacity = '0.7';
    this.degree =
      this.pdfRotateService.isInt(this.degree / 90) === false
        ? this.pdfRotateService.calculateNoForMod(
            this.range.nativeElement.value
          )
        : (this.r + degrees) % 360;

    this.r = this.degree;
    this.range.nativeElement.value = this.r;
    this.pointer.nativeElement.style.transform = `rotate(${this.r}deg)`;
  }

  nextSlide(): void {
    if (this.currNo !== this.singleDocument.files.length) {
      this.currNo += 1;
    }
    this.checkAngle();
    this.pointer.nativeElement.style.transform = `rotate(${this.r}deg)`;
    this.updatePageNavigation();
    this.isLoaded = true;
  }

  prevSlide(): void {
    if (this.currNo !== 1) {
      this.currNo -= 1;
    }
    this.checkAngle();
    this.pointer.nativeElement.style.transform = `rotate(${this.r}deg)`;
    this.updatePageNavigation();
    this.isLoaded = true;
  }

  close(): void {}

  handleOnSave(): void {}

  checkAngle(): void {
    const myInt = this.singleDocument.files.length;
    let intArr = Array.from({ length: myInt }, (_, i) => i + 1);

    this.pdfRotateService.images.forEach((el) => {
      if (el.page === this.currNo) {
        this.degree = el.angle;
        this.r = el.angle;
        this.range.nativeElement.value = this.r;
        intArr = intArr.filter((no) => no !== el.page);
      }
    });

    if (intArr.includes(this.currNo)) {
      this.degree = 0;
      this.r = 0;
      this.range.nativeElement.value = 0;
    }
    this.pointer.nativeElement.style.transform = `rotate(${this.r}deg)`;
  }

  onDomChange(
    event: Event & { target: HTMLDivElement },
    currPage: number
  ): void {
    if (event.target !== undefined) {
      this.pdfRotateService.images[this.currNo - 1] = {
        page: currPage,
        angle: Number(this.range.nativeElement.valueAsNumber),
      };
      localStorage.setItem(
        'images',
        JSON.stringify(
          this.pdfRotateService.images.filter(
            (el) => JSON.stringify(el) !== 'empty'
          )
        )
      );
      this.pointer.nativeElement.style.transform = `rotate(${this.r}deg)`;
    }
  }

  onKeyPressHandle(ev: KeyboardEvent): void {
    console.log(ev);
  }

  private cleanup(): void {
    this.r = 0;
    this.degree = 0;
    this.currNo = 1;
    this.pdfRotateService.images = [];
    localStorage.removeItem('images');
  }

  ngOnDestroy(): void {
    this.cleanup();
  }
}
