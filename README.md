# Myanmar Exchange Rates — Android App (Play Store)

မြန်မာငွေလဲနှုန်းများ app ကို Google Play Store မှာ တင်လို့ရအောင် လုပ်ထားတဲ့ project ပါ။
PC မရှိလည်း ဖုန်းတစ်လုံးတည်းနဲ့ အဆင့်အားလုံး လုပ်လို့ရပါတယ် — app ကို GitHub Actions က
cloud မှာ build လုပ်ပေးမှာပါ။

**App အချက်အလက်**
- App name: **Myanmar Exchange Rates**
- Package ID: **`com.yinthu.myanmarexchangerates`**
  - ⚠️ Play Store မှာ ပထမဆုံး တင်ပြီးရင် Package ID ကို **ပြောင်းလို့မရတော့ပါ**။
    မကြိုက်ရင် မတင်ခင် အခုပဲ ပြောပါ။
- Version: 1.0 (versionCode 1)

**App ထဲမှာ ပါတာတွေ**
- ဗဟိုဘဏ် (CBM) တရားဝင်နှုန်း — ငွေကြေး ၃၈ မျိုး၊ မနေ့ကနဲ့ အတက်အကျ
- အပြင်ဈေးကွက် နှုန်း — ဝယ်ဈေး/ရောင်းဈေး (USDT P2P ဈေးကွက် အချက်အလက်အပေါ် အခြေခံ)
- အပြင်ဈေးကွက် / ဗဟိုဘဏ် တရားဝင် ခလုတ်ပြောင်းကြည့်လို့ရ
- အကြီးပြမည့် ငွေကြေး ကိုယ်ကြိုက်တာ ရွေးလို့ရ
- ငွေလဲတွက်စက် (အပြန်အလှန်)
- ★ ကြိုက်နှစ်သက်ရာ ငွေကြေးတွေ အပေါ်တင်ထားလို့ရ၊ အစဉ်ရွှေ့လို့ရ

---

## အဆင့် ၁ — Google Play Developer အကောင့် ဖွင့်ပါ (ကိုယ်တိုင် လုပ်ရမယ်)

Play Store မှာ app တင်ဖို့ Developer အကောင့် လိုပါတယ်။ ဒါကို သူများက ကိုယ်စား
ဖွင့်ပေးလို့မရပါ — ကိုယ့်အမည်အရင်း၊ ကိုယ့် ID နဲ့ ကိုယ်တိုင် ဖွင့်ရပါမယ်။

1. ဖုန်း browser ကနေ **play.google.com/console** ကို သွားပါ။
2. ကိုယ့် Google အကောင့်နဲ့ ဝင်ပြီး Developer အကောင့် ဖွင့်ပါ။
3. **တစ်ကြိမ်တည်း $25** ပေးရပါတယ် (ကတ်နဲ့ ပေးရပြီး ပြန်အမ်းငွေ မရပါ)။
4. Identity verification — မှတ်ပုံတင်/ပတ်စပို့ ဓာတ်ပုံ တင်ပြီး အတည်ပြုရပါတယ်။
   ရက်အနည်းငယ် ကြာနိုင်ပါတယ်။
5. ⚠️ အကောင့်အသစ် (personal) တွေအတွက် Google က စည်းကမ်းတစ်ခု ရှိပါတယ် —
   Production (လူတိုင်း download လုပ်လို့ရတဲ့ အဆင့်) မတင်ခင် **Closed testing** မှာ
   **tester ၁၂ ယောက်** ကို **၁၄ ရက်** စမ်းသုံးခိုင်းရပါတယ်။ သူငယ်ချင်း/မိသားစု
   ၁၂ ယောက်ရဲ့ Gmail လိပ်စာတွေ ကြိုစုထားပါ။

## အဆင့် ၂ — GitHub repo ဖန်တီးပြီး ဒီ project ကို တင်ပါ

1. ဖုန်း browser ကနေ **github.com/new** ကို သွားပါ။
2. Repository name: `myanmar-exchange-rates-app` လို့ ပေးပါ။ **Private** ရွေးပါ။
   README/.gitignore ဘာမှ မထည့်ဘဲ Create လုပ်ပါ။
3. Muse ရဲ့ GitHub App ကို ဒီ repo ကို access ပေးပါ
   (github.com/apps/meta-muse-ai/installations/new မှာ repo ရွေးပါ)။
4. ပြီးရင် Muse ကို "repo ဖန်တီးပြီးပြီ၊ project တင်ပေးပါ" လို့ ပြောလိုက်ပါ —
   ဖိုင်အားလုံး Muse က push လုပ်ပေးပါမယ်။

> ကိုယ်တိုင် တင်ချင်ရင် GitHub repo စာမျက်နှာက "uploading an existing file" နဲ့
> ဖိုင်တွေ ရွေးတင်လို့ရပေမယ့် ဖိုင်များလို့ ဖုန်းနဲ့ ခက်ပါတယ်။ Muse ကို တင်ခိုင်းတာ
> အလွယ်ဆုံးပါ။

## အဆင့် ၃ — Signing keystore ဖန်တီးပါ (အရေးကြီးဆုံး အဆင့်)

App ကို လက်မှတ်ထိုးဖို့ keystore ဖိုင် (.jks) လိုပါတယ်။ ဒါက app ရဲ့ "သော့" ပါ။

**ဖုန်းပေါ်မှာ Termux app နဲ့ လုပ်ပါ** (Play Store ကနေ Termux ကို install လုပ်ပါ):

```bash
pkg update && pkg install openjdk-17
keytool -genkeypair -v -keystore release.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

- Password နှစ်ခါ ထည့်ခိုင်းပါမယ် — **မှတ်မိတဲ့ password ထည့်ပြီး စာအုပ်မှာ ရေးမှတ်ထားပါ။**
- နာမည်/မြို့ မေးရင် ကိုယ့်အချက်အလက် ထည့်ပါ (ဥပမာ နာမည်၊ Yangon၊ MM)။
- ပြီးရင် base64 စာသားအဖြစ် ပြောင်းပါ:

```bash
base64 -w0 release.jks > keystore-base64.txt
cat keystore-base64.txt
```

- ထွက်လာတဲ့ စာသားရှည်ကြီးကို copy ကူးထားပါ (နောက်အဆင့်မှာ သုံးရမယ်)။

> 🔐 **release.jks ဖိုင်နဲ့ password တွေကို လုံခြုံတဲ့နေရာမှာ backup လုပ်ထားပါ**
> (ဥပမာ ကိုယ့် Google Drive ရဲ့ private folder)။ ပျောက်သွားရင် app ကို update
> တင်ဖို့ ခက်သွားနိုင်ပါတယ်။ ဘယ်သူ့ကိုမှ မပေးပါနဲ့၊ GitHub repo ထဲလည်း မတင်ပါနဲ့။

## အဆင့် ၄ — GitHub Secrets ထည့်ပါ

1. GitHub repo → **Settings** → **Secrets and variables** → **Actions** →
   **New repository secret** ကို တစ်ခုချင်း ထည့်ပါ:

   | Secret name | တန်ဖိုး |
   |---|---|
   | `KEYSTORE_BASE64` | အဆင့် ၃ က copy ကူးထားတဲ့ စာသားရှည်ကြီး |
   | `KEYSTORE_PASSWORD` | keystore password |
   | `KEY_ALIAS` | `upload` |
   | `KEY_PASSWORD` | key password (keystore password နဲ့ အတူတူပဲ ထားခဲ့ရင် အဲဒါပဲ) |

## အဆင့် ၅ — App ကို build လုပ်ပြီး AAB ဒေါင်းလုပ်ပါ

1. GitHub repo → **Actions** tab → **Build Android (AAB + APK)** →
   **Run workflow** နှိပ်ပါ။
2. မိနစ်အနည်းငယ် စောင့်ပါ။ အစိမ်းရောင် ✓ ပေါ်လာရင် ပြီးပါပြီ။
3. အဲဒီ run ကိုနှိပ်ပြီး အောက်ဆုံးက **Artifacts** မှာ:
   - `myanmar-exchange-rates-aab` — Play Store တင်ဖို့ ဖိုင် (.aab)
   - `myanmar-exchange-rates-apk` — ဖုန်းမှာ တိုက်ရိုက် install လုပ်ပြီး စမ်းဖို့ (.apk)
   နှစ်ခုလုံး ဒေါင်းလုပ်လို့ရပါတယ် (zip ဖိုင်အဖြစ် ကျလာမယ်၊ ဖြည်လိုက်ပါ)။
4. APK ကို ဖုန်းမှာ install လုပ်ပြီး app အလုပ်လုပ်လား အရင်စမ်းပါ။
   Screenshot တွေလည်း ဒီကနေပဲ ရိုက်ထားပါ (Play Store listing အတွက် လိုပါတယ်)။

> Secrets မထည့်ရသေးရင်လည်း build က အလုပ်လုပ်ပါတယ်၊ ဒါပေမယ့် အဲဒီ AAB ကို
> Play Store တင်လို့မရပါ (debug key နဲ့ လက်မှတ်ထိုးထားလို့)။ အဆင့် ၃–၄ ပြီးမှ
> build လုပ်တဲ့ AAB ကိုပဲ တင်ပါ။

## အဆင့် ၆ — Privacy Policy URL ပြင်ပါ

Play Console က privacy policy link တောင်းပါတယ်။ ဒီ project ထဲမှာ
`docs/privacy-policy.html` အဆင်သင့် ပါပါတယ်။

1. အဲဒီဖိုင်ထဲက `your-email@example.com` နေရာမှာ ကိုယ့် email အစစ် ပြောင်းထည့်ပါ
   (Muse ကို ပြောင်းခိုင်းလို့ရပါတယ်)။
2. GitHub repo → **Settings** → **Pages** → Source: **Deploy from a branch** →
   Branch: `main`, folder: `/docs` ရွေးပြီး Save လုပ်ပါ။
3. မိနစ်အနည်းငယ်အကြာမှာ `https://<github-username>.github.io/myanmar-exchange-rates-app/privacy-policy.html`
   ဆိုတဲ့ link ရလာပါမယ်။ အဲဒါကို Play Console မှာ ထည့်ပါ။

## အဆင့် ၇ — Play Console မှာ App ဖန်တီးပြီး တင်ပါ

1. **play.google.com/console** → **Create app** → App name: `Myanmar Exchange Rates`၊
   App အမျိုးအစား၊ Free ရွေးပါ။
2. **Store listing** ဖြည့်ပါ:
   - Short description (အတို): `ဗဟိုဘဏ်နှုန်းနှင့် အပြင်ဈေးကွက်နှုန်း — မြန်မာကျပ်ဖြင့် ငွေလဲနှုန်းများ`
   - Full description (အရှည်): အောက်က စာသား copy ကူးထည့်လို့ရပါတယ်။
   - App icon: `store-assets/icon-512.png` (512×512 အဆင်သင့် ပါပါတယ်)
   - Feature graphic: `store-assets/feature-graphic-1024x500.png` (အဆင်သင့် ပါပါတယ်)
   - Phone screenshots: အဆင့် ၅ မှာ ရိုက်ထားတဲ့ screenshot ၂ ပုံအနည်းဆုံး
3. **App content** အပိုင်းတွေ ဖြည့်ပါ:
   - Privacy policy URL (အဆင့် ၆ က link)
   - Data safety: ဒီ app က personal data **မစုဆောင်းပါ** လို့ ဖြေပါ
     (အကောင့်မရှိ၊ ကြော်ငြာမရှိ၊ tracking မရှိ)
   - Content rating မေးခွန်းလွှာ ဖြေပါ (ငွေလဲနှုန်း ပြတဲ့ app ဖြစ်လို့ Everyone ရသင့်ပါတယ်)
   - Target audience: 18+ သို့မဟုတ် လူကြီးပိုင်း ရွေးပါ
4. **Testing → Closed testing** → track အသစ်ဖန်တီး → အဆင့် ၅ က **.aab** ဖိုင် upload
   လုပ်ပါ → tester ၁၂ ယောက်ရဲ့ Gmail ထည့်ပြီး link ပို့ပေးပါ။
5. **၁၄ ရက်** ပြည့်ပြီး tester တွေ သုံးပြီးရင် **Production** အတွက် လျှောက်လို့ရပါပြီ။
6. Google review က **ရက်အနည်းငယ်** ကြာပါတယ်။ ပယ်ချခံရရင် အကြောင်းရင်း email
   လာပါမယ် — ပြင်ပြီး ပြန်တင်လို့ရပါတယ်။

### Full description (copy ကူးထည့်ရန်)

```
Myanmar Exchange Rates — မြန်မာငွေလဲနှုန်းများ

မြန်မာကျပ် (MMK) နဲ့ ငွေကြေး ၃၈ မျိုးရဲ့ ငွေလဲနှုန်းကို တစ်နေရာတည်းမှာ ကြည့်လို့ရပါတယ်။

• ဗဟိုဘဏ် (CBM) တရားဝင်နှုန်း — နေ့တိုင်း update၊ မနေ့ကနဲ့ အတက်အကျ ပြပေးတယ်
• အပြင်ဈေးကွက် နှုန်း — ဝယ်ဈေး/ရောင်းဈေးနဲ့အတူ၊ နာရီတိုင်း update
• အကြီးပြမည့် ငွေကြေး ကိုယ်ကြိုက်တာ ရွေးထားလို့ရ (USD, THB, CNY, SGD စသည်)
• ငွေလဲတွက်စက် — ငွေကြေးအချင်းချင်း အပြန်အလှန် တွက်လို့ရ
• ★ ကြိုက်နှစ်သက်ရာ ငွေကြေးတွေ အပေါ်တင်ထားလို့ရ
• အကောင့်မလို၊ ကြော်ငြာမရှိ၊ personal data မစုဆောင်း

မှတ်ချက်: အပြင်ဈေးကွက်နှုန်းသည် USDT P2P ဈေးကွက် အချက်အလက်အပေါ် အခြေခံထားပြီး
အချိန်နှင့်အမျှ ပြောင်းလဲနိုင်ပါသည်။ နှုန်းများသည် ကိုးကားရန်အတွက်သာ ဖြစ်ပါသည်။
```

## App update တင်ချင်ရင်

1. `android/app/build.gradle` ထဲက `versionCode` ကို ၁ တိုးပါ (ဥပမာ 1 → 2)၊
   `versionName` ကို ပြောင်းပါ (ဥပမာ "1.1")။
2. Code ပြင် → GitHub ကို push → Actions က AAB အသစ် build → Play Console မှာ
   AAB အသစ် upload လုပ်ပါ။

## Project ဖွဲ့စည်းပုံ

```
www/                  Web app (index.html, css/, js/, assets/logo.jpg)
android/              Capacitor Android project (Gradle)
.github/workflows/    GitHub Actions — cloud build
docs/                 Privacy policy page (GitHub Pages အတွက်)
store-assets/         Play Store icon + feature graphic
capacitor.config.json App name / Package ID ဆက်တင်
```

## ရိုးရိုးသားသား ပြောရရင်

- ဒီ project ကို ဒီနေရာမှာ Android build **စမ်းမထားရသေးပါ** (ဒီ VM မှာ Java/Android
  SDK မရှိလို့)။ ပထမဆုံး GitHub Actions run မှာပဲ build အမှန်တကယ် စမ်းရမှာပါ။
  Error တက်ရင် Actions log ကို Muse ကို ပြလိုက်ပါ၊ ပြင်ပေးပါမယ်။
- Play Developer အကောင့် $25 နဲ့ identity verification ကို ကိုယ်တိုင် လုပ်ရပါမယ်။
- Closed testing ၁၂ ယောက် / ၁၄ ရက် စည်းကမ်းကြောင့် Production ရောက်ဖို့
  အနည်းဆုံး ၂ ပတ်ကျော် ကြာနိုင်ပါတယ်။
- အပြင်ဈေးကွက်နှုန်းက P2P ဈေးကွက် အချက်အလက်ဖြစ်လို့ ဆိုင်ပေါက်ဈေးနဲ့
  အနည်းငယ် ကွာနိုင်ပါတယ်။
