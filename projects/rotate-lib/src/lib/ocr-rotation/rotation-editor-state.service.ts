import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { normalizeRotation } from './angle-utils';
import { OcrRotationPage, RotationPageView } from './models';
import { OCR_ROTATION_CONFIG } from './rotation-config';

@Injectable()
export class RotationEditorState {
  private readonly config = inject(OCR_ROTATION_CONFIG);
  private readonly pageState = signal<readonly RotationPageView[]>([]);
  private readonly objectUrls = new Set<string>();

  readonly pages = this.pageState.asReadonly();
  readonly activePageId = signal<string | null>(null);
  readonly activePage = computed(
    () => this.pages().find((page) => page.id === this.activePageId()) ?? null
  );
  readonly activeIndex = computed(() =>
    this.pages().findIndex((page) => page.id === this.activePageId())
  );
  readonly modifiedPages = computed(() =>
    this.pages().filter(
      (page) => Math.abs(page.rotation - page.originalRotation) > 1e-8
    )
  );
  readonly modifiedIds = computed(
    () => new Set(this.modifiedPages().map((page) => page.id))
  );
  readonly modifiedCount = computed(() => this.modifiedPages().length);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.releaseObjectUrls());
  }

  setPages(pages: readonly OcrRotationPage[]): void {
    const ids = new Set<string>();
    for (const page of pages) {
      if (ids.has(page.id)) {
        throw new Error(`Duplicate page id: ${page.id}`);
      }
      ids.add(page.id);
    }

    const createdUrls: string[] = [];
    let nextPages: RotationPageView[];
    try {
      nextPages = pages.map((page) => {
        const rotation = normalizeRotation(
          page.rotation ?? 0,
          this.config.fineRange
        );
        let resolvedSrc: string;
        if (typeof page.src === 'string') {
          resolvedSrc = page.src;
        } else {
          if (typeof URL.createObjectURL !== 'function') {
            throw new Error('Object URLs are not available in this environment.');
          }
          resolvedSrc = URL.createObjectURL(page.src);
          createdUrls.push(resolvedSrc);
        }

        return {
          ...page,
          rotation,
          originalRotation: rotation,
          resolvedSrc,
        };
      });
    } catch (error) {
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
      throw error;
    }

    const previousActiveId = this.activePageId();
    this.releaseObjectUrls();
    createdUrls.forEach((url) => this.objectUrls.add(url));
    this.pageState.set(nextPages);
    this.activePageId.set(
      nextPages.some((page) => page.id === previousActiveId)
        ? previousActiveId
        : (nextPages[0]?.id ?? null)
    );
  }

  selectPage(pageId: string): void {
    if (this.pages().some((page) => page.id === pageId)) {
      this.activePageId.set(pageId);
    }
  }

  setRotation(pageId: string, rotation: number): void {
    const normalized = normalizeRotation(rotation, this.config.fineRange);
    this.pageState.update((pages) =>
      pages.map((page) =>
        page.id === pageId ? { ...page, rotation: normalized } : page
      )
    );
  }

  resetPage(pageId: string): void {
    const page = this.pages().find((item) => item.id === pageId);
    if (page) {
      this.setRotation(pageId, page.originalRotation);
    }
  }

  private releaseObjectUrls(): void {
    this.objectUrls.forEach((url) => URL.revokeObjectURL(url));
    this.objectUrls.clear();
  }
}
