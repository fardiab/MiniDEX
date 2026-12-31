# MiniDEX — ilk mübadilə

Lokal tədris layihəsi. Test tokenlərinin pul dəyəri yoxdur. Müqavilə auditdən keçməyib. Real aktivlər üçün istifadə etməyin.

## Başlatmaq

Node.js 24 ilə layihə qovluğunda `npm start` işlədin və [MiniDEX](http://127.0.0.1:5173/) səhifəsini açın. İlk quraşdırmada əvvəlcə `npm ci` işlədin. Serveri Ctrl+C ilə dayandırın. Hər başladanda yeni lokal şəbəkə yaranır. Səhifəni yeniləmək şəbəkəni sıfırlamır.

## Hovuz haradan gəlir?

1. `scripts/seed.cjs` iki ERC-20 test tokeni yaradır. Birinci hesab 10 tETH və 30 000 tUSDT yatırır. Buna görə ilkin LP payı tamamilə ona məxsusdur. İkinci hesab sənindir. Balansında 5 tETH və 15 000 tUSDT var.
2. `contracts/Pool.sol` daxilində `reserves()` müqavilənin faktiki token balanslarını oxuyur. İlkin qiymət 30 000 / 10 = 3 000 tUSDT-dir.
3. Mübadilə ekranında 1 tETH seç. `quote()` nəticəni hesablayır. Bu mərhələdə balans dəyişmir.

```text
Hesaba alınan giriş = 1 × 0,997 = 0,997 tETH
Çıxış = 30 000 × 0,997 / (10 + 0,997) ≈ 2 719,832682 tUSDT
```

4. **Swap tokens** düyməsinə bas. `approve` hovuza seçilmiş məbləği götürmək icazəsi verir. `swap` iki tokeni əks istiqamətlərdə köçürür. Nəticə göstəriləndən 0,5%-dən çox aşağı düşərsə, mübadilə baş tutmur.
5. Hovuzda 11 tETH və təxminən 27 280,167318 tUSDT qalır. Yeni qiymət təxminən 2 480,02 tUSDT-dir. Komissiya hovuzda qaldığı üçün ehtiyatların hasili artır. Son beş mübadilə Swap hadisələrindən oxunur.

## Özün likvidlik ver

İlkin vəziyyətdə **Add liquidity** bölməsində 1 tETH və 3 000 tUSDT yatır. İndi hovuzun təxminən 9,09%-i sənindir (1 / 11). LP tokeni bu payı göstərir. **Remove liquidity** hər iki ehtiyatdan payına düşən miqdarı qaytarır. Arada mübadilə baş veribsə, qaytarılan token miqdarları dəyişə bilər.

## Texniki qeydlər

- React və TypeScript kodu `src/main.tsx` faylındadır. Demo hesabını Hardhat imzalayır.
- MetaMask istəyə bağlıdır. Yalnız ayrıca test hesabı və lokal RPC `http://127.0.0.1:8545` (chain ID 31337) istifadə edin. Yeni hesabda lokal gas üçün ETH və test tokenləri ayrıca tələb olunur. Demo balansı avtomatik köçürülmür. Hesabı dəyişdikdə yenidən qoşulun.
- `npm test` müqaviləni ayrıca müvəqqəti şəbəkədə yoxlayır. `npm run build` müqavilələri, TypeScript və Vite yığımını yoxlayır. Demo işləmək üçün lokal RPC tələb edir.

## Layihənin strukturu

| Fayl | Təyinatı |
| --- | --- |
| `contracts/TestToken.sol` | Hər iki test tokeninin ERC-20 müqaviləsi |
| `contracts/Pool.sol` | Ehtiyatlar, qiymət hesabı, mübadilə və LP payları |
| `scripts/start.cjs` | Lokal Hardhat və Vite serverlərini başladır |
| `scripts/seed.cjs` | Müqavilələri yerləşdirir, ilkin balansları və hovuzu yaradır |
| `src/chain.ts` | Ethers vasitəsilə lokal şəbəkə və pul kisəsi bağlantısı |
| `src/main.tsx` | React ekranı, əməliyyatlar və tarixçə |
| `src/style.css` | İnterfeysin görünüşü |
| `test/pool.cjs` | Müqavilə testləri |

`npm run format` mənbə kodunu Prettier ilə formatlayır. `npm start` müqavilələrin ünvanlarını `public/local.json` faylına yazır. Bu fayl, paket qovluğu, yığım nəticələri, keş və lokal giriş məlumatları Git-ə daxil edilmir. Eyni paket versiyalarını quraşdırmaq üçün `package-lock.json` repozitoriyada saxlanılır.
