# My Portfolio Website - Overview 🚀

This repository contains the open-source version of my personal portfolio website.
Feel free to explore the code and use it for learning and inspiration.

---

## ⚠️ Usage Notice

This project is shared for learning purposes only.

Please do NOT:
- Clone or replicate the full website or design
- Repost it with minor content changes
- Use this project for commercial/client work
- Create tutorials or content using this exact project

If you use parts of the code, you must provide proper credit linking back to the original repository.

Build your own version — don’t just copy.

— Moncy Yohannan

---

## 🛠️ Instructions

The portfolio uses `ScrollSmoother` and `SplitText` from the official `gsap`
package. Review the applicable terms in the
[GSAP Standard License](https://gsap.com/standard-license).

---

## ⚙️ Tech Stack

React • TypeScript • GSAP • Three.js • WebGL • HTML • CSS • JavaScript

---

## Media manifest

The portfolio uses a checked-in static media manifest rather than scanning
folders in the browser. Vite publishes only `public/web-media`, which contains
the optimized images and videos plus the resume and model assets used by the
site. Original source media stays in `public/images` and `public/videos` and is
not included in Git or the production build.

After adding or removing web-ready media under `public/web-media/images` or
`public/web-media/videos`, or documents under `public/web-media/documents`,
regenerate the manifest with:

```sh
npm run media:manifest
```

Video previews use poster frames in `public/web-media/videos/posters`; the
manifest records browser-ready paths and video dimensions when `ffprobe` is
available.

---

## 🎨 Assets Usage

Some 3D assets included in this repository are free to use for learning purposes.

However:

- The original 3D avatar used on my live portfolio is NOT included in this repository
- That avatar is a custom asset created over ~1 month
- It is not open source and not available for reuse

Any usage, extraction, or redistribution of that avatar from my live website is strictly prohibited.

---

## 📄 License

This project is licensed under the Personal Portfolio License (PPL) v1.0.

See the LICENSE file for full details
