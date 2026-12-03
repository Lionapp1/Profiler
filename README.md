# Profiler — Akıllı Performans ve Bellek Analizörü

VS Code için açık kaynaklı, Türkçe bir performans izleme eklentisi. Eklenti Ana Bilgisayarı sürecinin CPU ve bellek kullanımını canlı olarak gösterir.

## Mevcut özellikler (0.1.0)

- Canlı CPU ölçümü ve bellek göstergeleri: RSS, kullanılan V8 yığını ve harici bellek.
- Son CPU ölçümlerini gösteren hafif performans panosu.
- Tasarruf Modu: Profiler'ın kendi ölçüm sıklığını düşürür.
- 500–10.000 ms arasında ayarlanabilir ölçüm aralığı.
- GitHub Actions üzerinde derleme kontrolü.

## Kaynaktan çalıştırma

1. Node.js 20 veya üzerini ve desteklenen bir VS Code sürümünü kurun.
2. Depoyu klonlayıp `npm install` çalıştırın.
3. `npm run compile` komutuyla derleyin.
4. Klasörü VS Code'da açıp F5'e basarak Eklenti Geliştirme Ana Bilgisayarı'nı başlatın.
5. Komut paletinden **Profiler: Performans Panosunu Aç** komutunu çalıştırın.

## Ölçüm kapsamı ve sınırlar

VS Code birden fazla eklentiyi aynı Eklenti Ana Bilgisayarı sürecinde çalıştırabilir. Bu nedenle panodaki süreç toplamları, eklenti başına CPU/RAM ölçümü olarak yorumlanmamalıdır. Tasarruf Modu yalnızca Profiler'ın kendi ölçüm sıklığını azaltır; başka eklentileri veya dil sunucularını durdurmaz. Eklenti bazında profilleme ve güvenli boşta çalışma alanı iyileştirmeleri, VS Code API sınırları değerlendirilerek sonraki aşamalarda ele alınacaktır.

## Yol haritası

- [x] Eklenti Ana Bilgisayarı süreç ölçümleri ve pano
- [x] Profiler'ın kendi izleme yükünü azaltan Tasarruf Modu
- [ ] VS Code profilleme entegrasyonu ve eklenti bazında raporlama
- [ ] Boşta çalışma alanı algılama ve güvenli, isteğe bağlı iyileştirmeler
- [ ] Windows süreç ölçümleri bağdaştırıcısı
- [ ] Linux/macOS desteği ve paketlenmiş VSIX sürümü

## Lisans

MIT
