# GitHub → Netlify দিয়ে সাইট লাইভ করা (ধাপে ধাপে)

এই পদ্ধতিতে Netlify নিজেই সাইট বিল্ড করে। পরে GitHub-এ ফাইল বদলালে সাইট **অটোমেটিক আপডেট** হবে।
আপনার কম্পিউটারে npm/Node কাজ না করলেও সমস্যা নেই — বিল্ড হবে Netlify-এর সার্ভারে।

**কোন ফাইল আপলোড করবেন:** `easy-silk-route-bd-github.zip` → extract করা ফোল্ডারের ভেতরের সব কিছু:
`index.html`, `package.json`, `package-lock.json`, `src/`, `public/`, `vite.config.ts`,
`tsconfig.json`, `netlify.toml`, `.gitignore`, README ও গাইড ফাইলগুলো।

**আপলোড করবেন না:** `node_modules/`, `dist/`, `release/`, `PREVIEW.html`, কোনো `.zip` ফাইল।
(এগুলো `.gitignore`-এ দেওয়া আছে, তাই Git নিজেই বাদ দেবে।)

---

## ধাপ ১ — GitHub অ্যাকাউন্ট ও রিপোজিটরি

1. **https://github.com** → Sign up / Log in
2. উপরে ডানে **+** → **New repository**
3. Repository name: `easy-silk-route-bd`
4. **Private** নির্বাচন করুন (ব্যবসার কোড গোপন থাকবে; Netlify private repo-ও পড়তে পারে)
5. **Create repository**

## ধাপ ২ — ফাইল আপলোড (ওয়েবসাইট থেকেই, কোনো Git কমান্ড ছাড়া)

1. নতুন রিপোতে **“uploading an existing file”** লিংকে ক্লিক করুন
   (অথবা **Add file → Upload files**)
2. extract করা ফোল্ডারের ভেতরের ফাইল/ফোল্ডারগুলো ড্র্যাগ করুন:
   - `index.html`, `package.json`, `package-lock.json`
   - `src` ফোল্ডার, `public` ফোল্ডার
   - `vite.config.ts`, `tsconfig.json`, `netlify.toml`
   - `README.md`, `DEPLOY-GUIDE.md`, `ORDER-DASHBOARD.md`, `LAUNCH-BANGLA.md`
   - `.gitignore` (ঐচ্ছিক; hidden ফাইল, না দেখালেও চলবে)
3. নিচে Commit message: `Initial website`
4. **Commit changes** চাপুন

> ফোল্ডার ড্র্যাগ করলে GitHub নিজেই ভেতরের ফাইলগুলো ঠিকঠাক রাখে।
> ফাইল সংখ্যা ১০০-এর নিচে — ওয়েব আপলোডে সমস্যা হবে না।

## ধাপ ৩ — Netlify-তে কানেক্ট

1. **https://app.netlify.com** → **Sign up with GitHub** (একই অ্যাকাউন্ট)
2. **Add new site → Import an existing project**
3. **GitHub** → Authorize → আপনার `easy-silk-route-bd` রিপো নির্বাচন করুন
4. Build settings — `netlify.toml` থেকে নিজেই বসে যাবে:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Node version:** 22
   (না বসলে হাতে এই তিনটি দিন)
5. **Deploy site** → ১–২ মিনিট অপেক্ষা করুন
6. সাইট লাইভ: `https://random-name.netlify.app`

## ধাপ ৪ — নাম ও ঠিকানা

- **Site configuration → Change site name** → যেমন `easysilkroutebd`
  → `https://easysilkroutebd.netlify.app`
- **Domain management → Add a domain** → নিজের ডোমেইন যোগ করুন → DNS সেট করুন
- HTTPS অটোমেটিক চালু হবে

## ধাপ ৫ — নিজের ড্যাশবোর্ড

লাইভ সাইটে যান: **`https://আপনার-সাইট.com/#admin`**
(PIN: **336635** — `src/data/orders.ts`-এ বদলান)

---

## ভবিষ্যতে পরিবর্তন করবেন যেভাবে

1. GitHub-এ আপনার রিপো খুলুন
2. যে ফাইল বদলাতে চান সেটিতে ক্লিক → পেন্সিল (Edit) আইকন
3. বদলান → **Commit changes**
4. Netlify নিজেই আবার বিল্ড করে ১–২ মিনিটে লাইভ সাইট আপডেট করবে
   (Netlify → **Deploys** ট্যাবে অগ্রগতি দেখবেন)

সাধারণ পরিবর্তনের জায়গা:
| কী | ফাইল |
|---|---|
| দাম, স্টক, পণ্য, WhatsApp, ইমেইল, ঠিকানা | `src/data/shop.ts` |
| রঙ ও ফন্ট | `src/index.css` |
| ড্যাশবোর্ড PIN, ডেমো অর্ডার | `src/data/orders.ts` |
| Supabase সংযোগ | `src/data/backend.ts` |

---

## বিল্ড ফেল করলে (Deploy failed)

Netlify → **Deploys** → ফেল করা ডিপ্লয় → **Deploy log** খুলুন।
**এররের প্রথম লাইনগুলো** দেখুন (শেষ নয়)।

সাধারণ কারণ ও সমাধান:

| এরর | সমাধান |
|---|---|
| `Could not read package.json` | রিপোর root-এ `package.json` নেই — ফাইলগুলো ভুল ফোল্ডারে আপলোড হয়েছে |
| `Cannot find module ...` | `src` বা `package-lock.json` আপলোড হয়নি |
| `Build script returned non-zero exit code` | log-এর উপরের আসল এরর দেখুন; লোকালি `npm run build` করে দেখুন |
| Node সংক্রান্ত এরর | `netlify.toml`-এ `NODE_VERSION = "22"` আছে কিনা দেখুন |
| ছবি আসছে না | ইন্টারনেট/ফটো URL চেক করুন (Pexels থেকে লোড হয়) |

**দ্রুত বিকল্প (বিল্ড ছাড়া):** `easy-silk-route-bd-website.zip` extract করে
**https://app.netlify.com/drop**-এ ড্র্যাগ করুন — রেডি সাইট, বিল্ড লাগে না।

---

## নিরাপত্তা

- GitHub **Private** রিপো রাখুন
- কোডে কোনো গোপন পাসওয়ার্ড/`service_role` key রাখবেন না (Supabase-এর **anon public** key ঠিক আছে)
- ড্যাশবোর্ড PIN শুধু স্ক্রিন লক — আসল সুরক্ষার জন্য Supabase Auth ব্যবহার করুন
- Netlify অ্যাকাউন্টে **২-ফ্যাক্টর লগইন** চালু করুন

---

## সংক্ষেপে

```
GitHub-এ কোড আপলোড
        ↓
Netlify → Import from GitHub
        ↓
Build: npm run build · Publish: dist
        ↓
লাইভ সাইট + অটো ডিপ্লয়
        ↓
/#admin → PIN 336635 → অর্ডার লিস্ট
```

হ্যাঁ — আপনি ঠিকভাবে ভেবেছেন। GitHub + Netlify এই প্রজেক্টের জন্য সবচেয়ে ভালো পদ্ধতি।
