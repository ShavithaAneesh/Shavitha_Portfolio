import {
  AfterViewInit,
  Directive,
  ElementRef,
  HostBinding,
  OnDestroy
} from '@angular/core';

@Directive({
  selector: '[appReveal]'
})
export class RevealDirective implements AfterViewInit, OnDestroy {
  @HostBinding('class.reveal') readonly revealClass = true;
  @HostBinding('class.is-in') visible = false;

  private observer?: IntersectionObserver;

  constructor(private host: ElementRef<HTMLElement>) {}

  ngAfterViewInit(): void {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      this.visible = true;
      return;
    }

    this.observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        this.visible = true;
        this.observer?.disconnect();
      }
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });

    this.observer.observe(this.host.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
