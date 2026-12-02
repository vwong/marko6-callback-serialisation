# marko6-debug

Minimal reproduction of over-serialisation when a callback prop closes over a
large `input`.

    npm install && npm run build && npm run measure

Expected output:

    /bad: ~609 kB, payload serialised: true
    /workaround: ~0.6 kB, payload serialised: false

- `/bad` (`list-bad`): passes `href(n) { return input.pageHref(...) }` to
  `<pagination>`. The callback calls a method on `input`, so it captures the
  whole of `input`, including the 5000-item `data` array, and Marko serialises
  all of it into the HTML.
- `/workaround` (`list-workaround`): same page, but the callback doesn't call a
  method on `input` (see below).

## What triggers it

Both are required:

1. The child reads the callback inside a **dynamic tag**
   (`<${cond ? "span" : "a"} href=input.href(...)>`). With a static `<a>` the
   function is never serialised, whatever it captures.
2. The callback **calls a method on `input`** (`input.pageHref(...)`, or uses
   `input` whole). Callbacks that only capture a small local (`page`), read
   `input.data.length`, read `input.pageHref` without calling it, or copy it
   first (`const fn = input.pageHref; fn(...)`) serialise just that value.

## Workaround keeping the callback API

`/workaround` (`list-workaround`) reads the function out of `input` first
(`<const/pageHref=input.pageHref>`) and the callback calls the local. Only that
function is serialised. Destructuring (`<const/{ pageHref }=input>`) works the
same. Wrapping in an intermediate arrow that still calls `input.pageHref(...)`
does not help (still ~609 kB): what matters is that nothing the callback reaches
is a method call on `input`. Caveat: the call is unbound, so this is only safe
if `pageHref` doesn't use `this`.
