# DweepOne — development journal

[Documentation home](README.md)

Prepared **14 December 2026** from the local Git history reachable from `dev` at `50f1d0acd8b77483d7b0daaad55602f38044e423`. Coverage: **99 commits**, including **30 merge commits**, dated **17 November–12 December 2026**. Dates and times below use **Asia/Dhaka (UTC+06:00)** and Git author timestamps. This checkout is not shallow; other branches and un-fetched remote work are outside this journal.

## How to read this journal

Read the dated summaries for your presentation. Expand a day's commit register only when you need the exact author, message or evidence. Commit links use the repository's configured GitHub origin; you can inspect the same commit locally with `git show <hash>`.

Summaries are based on commit messages, with changed-file inspection for early generic messages and the latest carousel changes. They are not a fresh audit of every historical diff. Author names are reproduced as recorded; similar names are not silently merged into one identity. Commit dates are not timesheets or proof of when all development happened. Merge commits record integration, and reverts can undo earlier work.

## Project story for your presentation

The history progresses from a visitor website and contact content, to database/image services and separate vendor/admin panels, then an interactive island map, service catalogs, environmental information and arrival counting. Later commits refine travel notices and admin-controlled photo publishing. Some features have remaining validation or operational limitations; use the [current overview](01-Project-Overview/README.md) for those boundaries.

## Daily journal

### 2026-11-17 — Initial website and contact content

Established the React/Vite site, landing-page styling and imagery. Repeated source updates refined the page; contact-directory assets and provider data were added. The early messages are generic, so this summary uses their changed-file lists rather than inventing a separate feature for every commit.

**Recorded authors:** Kamrul Hasan. **Commits:** 15.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 22:44 | [54958ba](https://github.com/khfaysal/DweepOne/commit/54958ba3d04547855d14e90f11ac95bc332452ec) | Kamrul Hasan | Change | Update Site source |
| 22:52 | [cb39b87](https://github.com/khfaysal/DweepOne/commit/cb39b87c83832e60f8d965bb72e3608b1e3dffca) | Kamrul Hasan | Change | Update Site source |
| 22:58 | [491e689](https://github.com/khfaysal/DweepOne/commit/491e68930bad331546d7f55e3b93e4a1e884842d) | Kamrul Hasan | Change | Update Site source |
| 23:05 | [f0c03a1](https://github.com/khfaysal/DweepOne/commit/f0c03a131952090014e0b21a04ce3679ec6cc789) | Kamrul Hasan | Change | Update Site source |
| 23:09 | [2802a01](https://github.com/khfaysal/DweepOne/commit/2802a01a18a9c0be4898a5b8c35476a894c34438) | Kamrul Hasan | Change | Update Site source |
| 23:13 | [c90ce9a](https://github.com/khfaysal/DweepOne/commit/c90ce9aaec3b0d6fa087e3cf00c827731b9f3ff9) | Kamrul Hasan | Change | Update Site source |
| 23:17 | [4a1716e](https://github.com/khfaysal/DweepOne/commit/4a1716e2f411a0173e423653e42c99f2c8f6ff2e) | Kamrul Hasan | Change | Update Site source |
| 23:21 | [4bb1465](https://github.com/khfaysal/DweepOne/commit/4bb14653015570142b6c629b29d4bc9ffb0dc470) | Kamrul Hasan | Change | Update Site source |
| 23:25 | [9e3d704](https://github.com/khfaysal/DweepOne/commit/9e3d7045573736ae8c90e252cffc4ab3c253aa32) | Kamrul Hasan | Change | Update Site source |
| 23:27 | [32107db](https://github.com/khfaysal/DweepOne/commit/32107db98b7b15952bbfe2bcd41d189cf79b29c1) | Kamrul Hasan | Change | Update Site source |
| 23:29 | [f2b269d](https://github.com/khfaysal/DweepOne/commit/f2b269d87422bab9f785b0a27c048dbe9dc5bd07) | Kamrul Hasan | Change | Update Site source |
| 23:30 | [847ff7f](https://github.com/khfaysal/DweepOne/commit/847ff7fe0c4fcd2925d2e965ea3acf9d7aff16ba) | Kamrul Hasan | Change | Update Site source |
| 23:36 | [1fbe481](https://github.com/khfaysal/DweepOne/commit/1fbe481e2b326df97316e541abf6eacd7e48cfc4) | Kamrul Hasan | Change | Update Site source |
| 23:41 | [f4f4cc9](https://github.com/khfaysal/DweepOne/commit/f4f4cc96574acfc057b08480e56ce417872f5221) | Kamrul Hasan | Change | Update Site source |
| 23:53 | [4d8692b](https://github.com/khfaysal/DweepOne/commit/4d8692b34312ae41d32001694a485552e447ea9f) | Kamrul Hasan | Change | Update Site source |

</details>

### 2026-11-19 — Presentation refinements and first PR integration

Updated page text, styles and provider content, then integrated pull request #1. The commit title focuses on name sizing, while its file list also includes provider-data changes.

**Recorded authors:** Kamrul Hasan, Kamrul Hasan Faysal. **Commits:** 2.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 14:43 | [50ad020](https://github.com/khfaysal/DweepOne/commit/50ad0209fc0e80b2d1b1b0de384a9df9cb2e1eb0) | Kamrul Hasan | Change | name size change |
| 14:56 | [689176d](https://github.com/khfaysal/DweepOne/commit/689176d589a44e935aa847fc596c62542f179d3f) | Kamrul Hasan Faysal | Merge | Merge pull request #1 from khfaysal/Faysal |

</details>

### 2026-11-20 — Frontend milestone and image backend

Recorded a frontend design milestone and contributor documentation. Added MongoDB Atlas/Cloudinary integration code, an image API, migration tooling and related tests. These commits establish implementation work, not independently verified live-service success.

**Recorded authors:** Kamrul Hasan, Kamrul Hasan Faysal. **Commits:** 3.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 22:29 | [85cfc1a](https://github.com/khfaysal/DweepOne/commit/85cfc1af1908c416d2b5a2e130174d27d48382df) | Kamrul Hasan | Change | frontend design almost done for now |
| 23:04 | [0d6568d](https://github.com/khfaysal/DweepOne/commit/0d6568dbf9e3e10fbfcd1f2e2b848c0023d7732e) | Kamrul Hasan Faysal | Merge | Merge pull request #2 from khfaysal/dev |
| 23:59 | [98f1bd2](https://github.com/khfaysal/DweepOne/commit/98f1bd271f34d209884e885a76ba665548b39e11) | Kamrul Hasan | Change | configure MongoDB Atlas and Cloudinary integration |

</details>

### 2026-11-21 — Backend integration merged

Merged pull request #3 containing the preceding database/image-backend work. This date records integration, not a separate new feature.

**Recorded authors:** Kamrul Hasan Faysal. **Commits:** 1.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 00:04 | [28e3041](https://github.com/khfaysal/DweepOne/commit/28e30415f59a3584bd2512760e2cb2b72ec176a6) | Kamrul Hasan Faysal | Merge | Merge pull request #3 from khfaysal/dev |

</details>

### 2026-11-22 — Vendor and administrator panels

Added vendor and super-admin dashboards alongside the visitor application. Follow-up work recorded bug fixes, images and feature additions, followed by pull request #4.

**Recorded authors:** Kamrul Hasan, Kamrul Hasan Faysal. **Commits:** 3.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 03:07 | [4b20188](https://github.com/khfaysal/DweepOne/commit/4b20188849df64ce290fe5a97a0a0007278d6753) | Kamrul Hasan | Change | Addition of two more pannel for Vendor's dashboardand Super Admins's dashboard in the system |
| 23:07 | [dba4873](https://github.com/khfaysal/DweepOne/commit/dba4873611ec2c1a0c012dd05126386d58212277) | Kamrul Hasan | Change | fix some bugs and add some images, features as well |
| 23:18 | [27e7358](https://github.com/khfaysal/DweepOne/commit/27e73587636f4e907402312e1cd815215814cd11) | Kamrul Hasan Faysal | Merge | Merge pull request #4 from khfaysal/dev |

</details>

### 2026-11-25 — Shared deployment routing and Explorer foundations

Worked on serving all three panels from one Vercel domain, domain issues, codebase organization and MongoDB connectivity configuration. Added the project map/work tracker and an Explore Saint Martin visual feature; also recorded an admin portal fix. Configuration-related commit titles do not establish current provider availability.

**Recorded authors:** Kamrul Hasan, Kamrul Hasan Faysal, Md Nadim Mahmud. **Commits:** 12.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 00:01 | [d100449](https://github.com/khfaysal/DweepOne/commit/d100449127246ffcb72d5e663a2051ec81675c0d) | Kamrul Hasan | Change | feat(routing): serve client, vendor, and admin panels on one Vercel domain |
| 00:07 | [3e5bb37](https://github.com/khfaysal/DweepOne/commit/3e5bb37a6c6a313bf6ccf273bd6eb7871977de2f) | Kamrul Hasan Faysal | Merge | Merge pull request #5 from khfaysal/dev |
| 00:31 | [ee8c197](https://github.com/khfaysal/DweepOne/commit/ee8c197784750b63cb790a41cfa6ed98fcc0935d) | Kamrul Hasan | Change | some domain related issues solved |
| 00:49 | [971c9f6](https://github.com/khfaysal/DweepOne/commit/971c9f6c9cf2b8611ac83c723b107dd4019002ec) | Md Nadim Mahmud | Change | Work tracker, project map, geographical feature has been released |
| 00:52 | [44b55d7](https://github.com/khfaysal/DweepOne/commit/44b55d7d7c8070682224b51b1d6aca931b2f55a9) | Kamrul Hasan Faysal | Merge | Merge pull request #6 from khfaysal/dev1 |
| 00:53 | [a7d1031](https://github.com/khfaysal/DweepOne/commit/a7d103101ef16ff840653ffcbfbacb8cf5ed618c) | Kamrul Hasan Faysal | Merge | Merge pull request #7 from khfaysal/dev |
| 01:25 | [48c129c](https://github.com/khfaysal/DweepOne/commit/48c129cd42b941115ae95181a74ea781b39b99db) | Md Nadim Mahmud | Change | Explore Saint Martin visual feature added |
| 11:27 | [da3e448](https://github.com/khfaysal/DweepOne/commit/da3e4480b14818f694a4f2869757ff6d601f1c65) | Md Nadim Mahmud | Change | fix the super admin portal bug |
| 11:36 | [6099182](https://github.com/khfaysal/DweepOne/commit/609918297f5d040377b5e4b3fee77f97f7653092) | Kamrul Hasan Faysal | Merge | Merge pull request #8 from khfaysal/dev1 |
| 19:08 | [d63ce75](https://github.com/khfaysal/DweepOne/commit/d63ce75693e08714231fd7454322b0aa47d3cf5f) | Kamrul Hasan | Change | form the codebase nicely and fix the ip probelm of mongodb |
| 19:10 | [c70f311](https://github.com/khfaysal/DweepOne/commit/c70f31171c542247a5d2b079fb9c31e79ce3b0da) | Kamrul Hasan Faysal | Merge | Merge pull request #9 from khfaysal/dev |
| 19:32 | [a7b4528](https://github.com/khfaysal/DweepOne/commit/a7b4528011cf89120bf23b865aa160cb2dd8cbf3) | Kamrul Hasan | Change | add the database credentials to the deploy center and some changes to the vendor and super admin login dashboard |

</details>

### 2026-11-26 — Interactive Island Explorer

Updated 3D buildings and landmarks, built an interactive Explorer interface, and connected it to existing APIs. These steps describe software integration; they do not prove surveyed building accuracy or verified map coverage.

**Recorded authors:** Md Nadim Mahmud. **Commits:** 3.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 01:00 | [f7d6128](https://github.com/khfaysal/DweepOne/commit/f7d6128f1b85e6d4002c8b0fea505da221c5f1ae) | Md Nadim Mahmud | Change | 3d building and landmark has been updated |
| 20:41 | [b9043e2](https://github.com/khfaysal/DweepOne/commit/b9043e28ee2f1ceec546c4f47ff0a2074b248fe8) | Md Nadim Mahmud | Change | built interactive island explorer interface |
| 21:43 | [afcc85c](https://github.com/khfaysal/DweepOne/commit/afcc85c3394f482be2a61a4fb27c213c2431adef) | Md Nadim Mahmud | Change | integrate island explorer with existing APIs |

</details>

### 2026-11-28 — Vendor/admin functionality and environment layers

Expanded vendor profile/service functionality and admin portal features. Integrated PlasticLoop and SOS map layers. Commit wording such as “almost complete” is the author’s milestone description, not evidence that every workflow was production-ready.

**Recorded authors:** Kamrul Hasan, Kamrul Hasan Faysal, Md Nadim Mahmud. **Commits:** 6.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 17:28 | [9eeaca3](https://github.com/khfaysal/DweepOne/commit/9eeaca38cbe127189ff9b4128cc70a2ec9cd71d7) | Kamrul Hasan | Change | make the vendor pannel almost complete, the ui, its functionality, vendors profile, service portion all together |
| 17:32 | [591912f](https://github.com/khfaysal/DweepOne/commit/591912f47b19e9a8d17246cb8ab9c4ecb1a26153) | Kamrul Hasan Faysal | Merge | Merge pull request #10 from khfaysal/dev |
| 22:34 | [ab60c25](https://github.com/khfaysal/DweepOne/commit/ab60c252eaedd0b4d9bdf6bf23099a739a965ed8) | Md Nadim Mahmud | Change | feat: integrate PlasticLoop and SOS map layers |
| 22:38 | [cf0ee7e](https://github.com/khfaysal/DweepOne/commit/cf0ee7e01a3fcd59eb190417f76ad6c8ef72ff5f) | Kamrul Hasan | Change | add some more details in the vendor portal |
| 23:20 | [618d2b6](https://github.com/khfaysal/DweepOne/commit/618d2b609edd4b1b2a71f38b6b3f65e26b9fb671) | Kamrul Hasan | Change | now add all the necessary features for the admin portal |
| 23:25 | [d433bc5](https://github.com/khfaysal/DweepOne/commit/d433bc52b03cc7af655af2e5088d2b9f6d5a9b0b) | Kamrul Hasan Faysal | Merge | Merge pull request #11 from khfaysal/dev |

</details>

### 2026-11-29 — Service pages and Explorer documentation

Finalized an Explorer documentation pass and refined Stay, Food & Drinks, Ride, Sea Experience and SeaRoute pages, including navigation/header behavior. Integrated pull request #12.

**Recorded authors:** Md Nadim Mahmud, Kamrul Hasan, Kamrul Hasan Faysal. **Commits:** 7.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 00:12 | [57117d7](https://github.com/khfaysal/DweepOne/commit/57117d7a25103d2de2bca0fcf384810c36ddf049) | Md Nadim Mahmud | Change | docs: finalize island explorer documentation |
| 15:00 | [8bc67d6](https://github.com/khfaysal/DweepOne/commit/8bc67d62a4ec77fcd38244862430424fd675fc42) | Kamrul Hasan | Change | fix the structure of Stay section and scroll to direct dashboard from the landing page insted of just click discover button |
| 15:10 | [45d2297](https://github.com/khfaysal/DweepOne/commit/45d2297c30c994f0f426930b408429426f94f279) | Kamrul Hasan | Change | Food & Drinks portion complete intigrating |
| 17:28 | [98ae512](https://github.com/khfaysal/DweepOne/commit/98ae512e68bfb222984618544f7ace09a8e1da83) | Kamrul Hasan | Change | change the ui of Ride and Sea Experience section too in the client portal |
| 17:38 | [bfa505b](https://github.com/khfaysal/DweepOne/commit/bfa505bf4e7cd7e52bbb30e7f680f47716fdff3b) | Kamrul Hasan | Change | update the last portion SeaRoute in the client side |
| 19:08 | [f3a5f6a](https://github.com/khfaysal/DweepOne/commit/f3a5f6a26c366f73103515affc0204c8d5a070ee) | Kamrul Hasan Faysal | Merge | Merge pull request #12 from khfaysal/dev |
| 22:42 | [270a934](https://github.com/khfaysal/DweepOne/commit/270a9347eba47f3df87e635685736a04ff7efc70) | Kamrul Hasan | Change | fix the top bar of service section while entering one |

</details>

### 2026-11-30 — Imagery and terrain configuration

Recorded a fix enabling satellite imagery and World Terrain in the Explorer. Provider access and actual geographic coverage are separate verification questions.

**Recorded authors:** Md Nadim Mahmud. **Commits:** 1.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 21:59 | [e326ca9](https://github.com/khfaysal/DweepOne/commit/e326ca9c5cc4a420694050702d4b68b485c87e45) | Md Nadim Mahmud | Change | fix: enable satellite imagery and World Terrain in Island Explorer |

</details>

### 2026-12-01 — Place discovery and integration fixes

Recorded an authentication fix, island POI collection/normalization, dynamic markers/labels and interactive place details. Also fixed service-image reload behavior, added a 3D-logo animation and integrated branch changes. POI collection alone is not evidence that all records are reviewed or accurate.

**Recorded authors:** Md Nadim Mahmud, Kamrul Hasan, Kamrul Hasan Faysal. **Commits:** 9.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 00:46 | [ad50ac4](https://github.com/khfaysal/DweepOne/commit/ad50ac41d35f6f926d7a2cb8afe44e9eaab16bf2) | Md Nadim Mahmud | Change | authentication error fixed |
| 21:53 | [d06f4e4](https://github.com/khfaysal/DweepOne/commit/d06f4e4952804527469ae548cceda5ecf3d4721f) | Md Nadim Mahmud | Change | feat: collect and normalize island-wide POI data |
| 22:08 | [6644320](https://github.com/khfaysal/DweepOne/commit/664432016bdc958c0c8d09294644db2c6ac0d8db) | Kamrul Hasan | Merge | Merge master into dev1 and resolve conflicts |
| 22:14 | [5b1b4e3](https://github.com/khfaysal/DweepOne/commit/5b1b4e31a587dc17a2b510aa7dd09f2108eebc44) | Kamrul Hasan | Change | fix the problems of reloding the images of service pictures in client pannel |
| 22:17 | [49848ad](https://github.com/khfaysal/DweepOne/commit/49848ad69127b853474303d78993d6d446f1de89) | Kamrul Hasan Faysal | Merge | Merge pull request #13 from khfaysal/dev1 |
| 22:17 | [256464c](https://github.com/khfaysal/DweepOne/commit/256464cf72b3f47c5b730db3df2916ceb4a37b69) | Md Nadim Mahmud | Change | feat: add dynamic POI markers and geographic labels |
| 22:18 | [be57700](https://github.com/khfaysal/DweepOne/commit/be5770095f55617429ba472061307979f6b06f0d) | Kamrul Hasan Faysal | Merge | Merge pull request #14 from khfaysal/dev |
| 22:29 | [217c72f](https://github.com/khfaysal/DweepOne/commit/217c72f84ff6a4d44b6d7d398f6536bd6597adce) | Kamrul Hasan | Change | add the animation in the 3d logo |
| 22:40 | [8604c57](https://github.com/khfaysal/DweepOne/commit/8604c57ffd5bd7ee13d853c418d550686dc828a6) | Md Nadim Mahmud | Change | feat: add interactive place details and discovery |

</details>

### 2026-12-02 — QR arrival counter, service refinement and carousel iterations

Added SeaRoute QR counting and a welcome/scan-validation flow; later changed the reporting window to 06:00–18:00 with a 06:00 reporting-day boundary. Refined service categories, homepage cards and map-arrival timing. Place discovery and PlasticLoop also received changes. Carousel work was introduced, reverted and revisited: the history includes reverts 7206cd9 and 6cc75e0 as well as subsequent fixes. Do not count every merged/reverted attempt as a permanently delivered feature. These counters represent accepted submissions, not independently verified unique passengers.

**Recorded authors:** Md Nadim Mahmud, Kamrul Hasan Faysal, Kamrul Hasan. **Commits:** 30.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 00:18 | [dab7705](https://github.com/khfaysal/DweepOne/commit/dab77056e0c1fe8724f6cf7fff6e6e6a630f54d7) | Md Nadim Mahmud | Change | feat: add dynamic POI markers and geographic labels, feat: add interactive place details and discovery, feat: integrate verified POIs with admin and business management |
| 00:29 | [b830455](https://github.com/khfaysal/DweepOne/commit/b83045507d079147e82be37b52a196514d3bdbe5) | Md Nadim Mahmud | Merge | merge: integrate remote dev1 changes and resolve conflicts |
| 01:19 | [2352b94](https://github.com/khfaysal/DweepOne/commit/2352b94b2debb6c703b59500a5dd43e6d651cd19) | Md Nadim Mahmud | Change | Add PlasticLoop historical carousel and admin publishing |
| 01:27 | [c36f1a4](https://github.com/khfaysal/DweepOne/commit/c36f1a4b96d85dddc6db7fc3f5afac5af326bd5b) | Kamrul Hasan Faysal | Merge | Merge pull request #15 from khfaysal/dev1 |
| 01:44 | [7206cd9](https://github.com/khfaysal/DweepOne/commit/7206cd9e4922162fd43bb1388c313028d0b22c40) | Kamrul Hasan Faysal | Revert | Revert "Dev1" |
| 01:46 | [1068d14](https://github.com/khfaysal/DweepOne/commit/1068d14a5712e052ec72ef295dc9655f69f43658) | Kamrul Hasan Faysal | Merge | Merge pull request #16 from khfaysal/revert-15-dev1 |
| 02:38 | [a7c6073](https://github.com/khfaysal/DweepOne/commit/a7c6073b1b1bbe8f1deb4cad2292ff57996b533b) | Kamrul Hasan | Change | add some info |
| 02:43 | [2a108a0](https://github.com/khfaysal/DweepOne/commit/2a108a0c99cb9057b28025f62a5ec66b15a5ff50) | Kamrul Hasan | Merge | Merge master and resolve map and routing conflicts |
| 02:43 | [327a810](https://github.com/khfaysal/DweepOne/commit/327a810b6bd8d79f3afa024a21907c4b5f8882d1) | Kamrul Hasan Faysal | Merge | Merge pull request #17 from khfaysal/feat/food-menu-listings |
| 03:10 | [6b9f0c1](https://github.com/khfaysal/DweepOne/commit/6b9f0c174b8bde7f058888c1f4f5507f8eeeec18) | Kamrul Hasan | Change | Remove unused ride and food categories from client portal |
| 03:10 | [36dc649](https://github.com/khfaysal/DweepOne/commit/36dc6494d5e674a54149c29dc7fac658bb071c9f) | Kamrul Hasan | Change | Update client ride/food categories and listing headings |
| 03:11 | [8bc9dca](https://github.com/khfaysal/DweepOne/commit/8bc9dca3703f0fe2bece3499f04df0ef00bca645) | Kamrul Hasan Faysal | Merge | Merge pull request #18 from khfaysal/feat/food-menu-listings |
| 03:30 | [5427531](https://github.com/khfaysal/DweepOne/commit/5427531a9cb06c6f00baa1171826b38ec9e2354d) | Kamrul Hasan | Change | Update client sea experiences and add SeaRoute QR visitor counter |
| 03:31 | [915bda5](https://github.com/khfaysal/DweepOne/commit/915bda5f5e77071165aa7308e0eff55e13c46bff) | Kamrul Hasan Faysal | Merge | Merge pull request #19 from khfaysal/feat/food-menu-listings |
| 03:37 | [30a69f9](https://github.com/khfaysal/DweepOne/commit/30a69f99a96fd0c7d1cfa6b4fba512a6caadfb35) | Kamrul Hasan | Change | Add Welcome to Saint Martin banner and no-login QR scan validation |
| 03:38 | [b7a8c3e](https://github.com/khfaysal/DweepOne/commit/b7a8c3e4a5ddf249d238a4634b39c5bb11c2b346) | Kamrul Hasan Faysal | Merge | Merge pull request #20 from khfaysal/feat/food-menu-listings |
| 03:54 | [596b6d7](https://github.com/khfaysal/DweepOne/commit/596b6d7a21fbfab76eb60aaec21b099c01b0d644) | Kamrul Hasan | Change | Add Super Admin-managed Saint Martin timeline carousel |
| 04:00 | [9ec8f0d](https://github.com/khfaysal/DweepOne/commit/9ec8f0d624683e6f0b160b578a04dd4d67bbef15) | Kamrul Hasan | Merge | Merge remote-tracking branch 'origin/master' into dev |
| 04:00 | [c4a0256](https://github.com/khfaysal/DweepOne/commit/c4a02563aaab153a4066b3d4ad4c41a3248f4abf) | Kamrul Hasan Faysal | Merge | Merge pull request #21 from khfaysal/dev |
| 04:02 | [6cc75e0](https://github.com/khfaysal/DweepOne/commit/6cc75e0c9d88fca18f7a6ae5f4b8a3deea27cc85) | Kamrul Hasan Faysal | Revert | Revert "Add Super Admin-managed Saint Martin timeline carousel" |
| 04:02 | [cab7c8a](https://github.com/khfaysal/DweepOne/commit/cab7c8a3b2240fff16a381f84c2dec077aea1b75) | Kamrul Hasan Faysal | Merge | Merge pull request #22 from khfaysal/revert-21-dev |
| 09:36 | [8f9b3d9](https://github.com/khfaysal/DweepOne/commit/8f9b3d9c51e4f25da38cf427dd9f8f1cff80b80d) | Kamrul Hasan | Change | fix the time of 3d map comming |
| 09:43 | [ee5bd12](https://github.com/khfaysal/DweepOne/commit/ee5bd124265962e7e1745b0bb8974cd2cc567181) | Kamrul Hasan Faysal | Merge | Merge pull request #23 from khfaysal/fix/island-arrival-speed |
| 10:25 | [8b34fe9](https://github.com/khfaysal/DweepOne/commit/8b34fe912bf2dd21573e7ce5a88355ea8f6f8e91) | Kamrul Hasan | Change | Count QR arrivals from 6 AM to 6 PM and reset daily at 6 AM |
| 10:31 | [4dbd5c0](https://github.com/khfaysal/DweepOne/commit/4dbd5c0d0b6a9057ff9e068d5e106664dfdbe186) | Kamrul Hasan Faysal | Merge | Merge pull request #24 from khfaysal/fix/island-arrival-speed |
| 11:13 | [e22274f](https://github.com/khfaysal/DweepOne/commit/e22274fb65ab1a30986b21812c7a3f6f7bb34144) | Md Nadim Mahmud | Change | Some modification has been done for PLasticLoop |
| 11:31 | [f443e96](https://github.com/khfaysal/DweepOne/commit/f443e9634cfb8ce645a0b684757a0a5fc4a614f2) | Kamrul Hasan | Change | Improve homepage layout, visitor counter and service cards |
| 11:33 | [b9416ec](https://github.com/khfaysal/DweepOne/commit/b9416ec82b0ff665b4e90ba2074828bbe7743276) | Md Nadim Mahmud | Change | Plasticloox fix in super admin |
| 11:50 | [7b7c9d6](https://github.com/khfaysal/DweepOne/commit/7b7c9d641b2ee619f8fe49db371b974cb5ec9dd6) | Md Nadim Mahmud | Merge | Solve conflict issue |
| 11:52 | [f8ae64d](https://github.com/khfaysal/DweepOne/commit/f8ae64d421d16221c700abdd569ca1f4e6ca0d53) | Kamrul Hasan Faysal | Merge | Merge pull request #25 from khfaysal/dev1 |

</details>

### 2026-12-06 — Vendor contact details

Added contact information to vendor details, as recorded by commit 85fa978.

**Recorded authors:** Kamrul Hasan. **Commits:** 1.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 16:41 | [85fa978](https://github.com/khfaysal/DweepOne/commit/85fa978d9735c6a1638976c8c6f14ace62a06725) | Kamrul Hasan | Change | add contact to vendor's details |

</details>

### 2026-12-12 — Travel notices and admin-managed photo carousel

Updated travel notices and dashboard colors, added a client carousel controlled from the admin panel, refined its UI and added admin editing. The latest commit changes rotation to two seconds and allows optional source metadata. Its title “ready for production” is preserved in the register below; the inspected diff supports those changes, not a deployment certification or proof of live tests.

**Recorded authors:** Kamrul Hasan. **Commits:** 6.

<details>
<summary>View dated commit references</summary>

| Time | Commit | Author | Kind | Recorded message |
| --- | --- | --- | --- | --- |
| 16:35 | [1e03e3a](https://github.com/khfaysal/DweepOne/commit/1e03e3ab1431a7b1eba666199ee098bdb9f79e89) | Kamrul Hasan | Change | update travel notice section |
| 17:01 | [12d2e06](https://github.com/khfaysal/DweepOne/commit/12d2e06b5ff1ed1558a34852135becce398c7f29) | Kamrul Hasan | Change | update some color of dashboard |
| 17:09 | [6fcffe6](https://github.com/khfaysal/DweepOne/commit/6fcffe6085d65be37264d572ea2608a310d0faae) | Kamrul Hasan | Change | add the carousel to the client panel and it is accecible from admin panel |
| 22:59 | [a53e3b2](https://github.com/khfaysal/DweepOne/commit/a53e3b262e684ea30d42d8f26f6866d7cb76b6a4) | Kamrul Hasan | Change | fix the carousel ui |
| 23:12 | [a3c72b8](https://github.com/khfaysal/DweepOne/commit/a3c72b8fc241fe06d010ce9c912cddf77195f053) | Kamrul Hasan | Change | add edit feature for carousel in admin panel |
| 23:28 | [50f1d0a](https://github.com/khfaysal/DweepOne/commit/50f1d0acd8b77483d7b0daaad55602f38044e423) | Kamrul Hasan | Change | ready for production |

</details>

## Work after the latest commit

The local documentation reorganization and this journal are not yet represented by commits in the history above. They are deliberately excluded from the dated commit register. No commits dated 13–14 December appear in the inspected history; this does not mean no work occurred on those days. Uncommitted work is recorded separately in the [shared work tracker](../docs/work-tracker.md).

## Updating the journal

After new work is committed, read `git log --reverse --date=iso-strict --format="%h | %aI | %an | %s" HEAD`. Add a dated summary and its commit references, account for reverts, and update the coverage hash/count. Keep historical commit claims separate from present-day implementation and testing results. Do not infer test passes or deployment success from a commit title.
