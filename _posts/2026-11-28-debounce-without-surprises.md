---
layout: post
title: Debouncing without surprises in TypeScript
date: 2026-11-28 09:00:00 +0000
author: armstrong-asenavi
image: /assets/images/posts/debounce-cover.svg
image_alt: The text debounce() on a blue gradient background
description: A small, typed debounce utility that supports cancel, flush, and leading-edge calls, and the tests that keep it honest.
tags: [typescript, javascript, testing]
---
Most debounce helpers work until you need to cancel one on unmount or flush it before a page navigation. Then you discover that the version you copied has no way to do either. Here is a version that does.

## The implementation

```typescript
export interface Debounced<A extends unknown[]> {
  (...args: A): void;
  cancel(): void;
  flush(): void;
}

export function debounce<A extends unknown[]>(
  fn: (...args: A) => void,
  wait: number,
  { leading = false } = {}
): Debounced<A> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let pending: A | undefined;

  const invoke = () => {
    if (pending) fn(...pending);
    pending = undefined;
  };

  const debounced = ((...args: A) => {
    const startingFresh = timer === undefined;
    pending = args;
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      if (!leading) invoke();
      else pending = undefined;
    }, wait);
    if (leading && startingFresh) invoke();
  }) as Debounced<A>;

  debounced.cancel = () => {
    clearTimeout(timer);
    timer = undefined;
    pending = undefined;
  };

  debounced.flush = () => {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    invoke();
  };

  return debounced;
}
```

## Why it is shaped this way

### Arguments are stored, not closed over

The timer fires with the most recent arguments, so `flush()` can run the pending call immediately without guessing what the caller meant.

### Leading and trailing are exclusive

With `leading: true`, the first call in a burst runs right away and the rest are dropped until the quiet period ends. Combining both edges is possible, but it surprises people more often than it helps.

## Testing with fake timers

```typescript
import { describe, it, expect, vi } from "vitest";
import { debounce } from "./debounce";

describe("debounce", () => {
  it("runs once with the last arguments", () => {
    vi.useFakeTimers();
    const spy = vi.fn();
    const d = debounce(spy, 100);

    d("a");
    d("b");
    vi.advanceTimersByTime(100);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith("b");
  });

  it("flush runs the pending call immediately", () => {
    vi.useFakeTimers();
    const spy = vi.fn();
    const d = debounce(spy, 100);

    d("x");
    d.flush();

    expect(spy).toHaveBeenCalledWith("x");
  });
});
```

Fake timers keep these tests instant and deterministic. If you test debounce with real `setTimeout` calls, you will eventually get a flaky CI run.
