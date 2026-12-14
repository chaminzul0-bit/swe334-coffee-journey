# My Internet Programming Journey + Buy Me a Coffee

SWE334 · Интернэт програмчлал — семинарын бие даалт.

## Файлууд
- `index.html` — семантик бүтэц (header, main, section, footer, ганц h1)
- `style.css` — mobile-first CSS (768px, 1100px breakpoint)
- `script.js` — аяллын картууд (массив + map/forEach), кофе хандив, Supabase + localStorage

## VS Code дээр ажиллуулах
1. Хавтсыг VS Code-оор нээнэ.
2. **Live Server** өргөтгөл суулгаад `index.html` дээр баруун товч → *Open with Live Server*.

## Supabase
Дэмжигчид `coffee_supporters` хүснэгтэд хадгалагдана. Row Level Security асаалттай:
зочид зөвхөн уншиж, шинээр нэмж чадна (засах, устгах боломжгүй).
`script.js` доторх түлхүүр нь *publishable* key тул браузерт ил байхад аюулгүй.
Supabase холбогдохгүй бол самбар автоматаар localStorage дээр ажиллана.

## Deploy
Vercel эсвэл GitHub Pages дээр шууд байршуулна (build алхам шаардлагагүй).

> Анхааруулга: Кофе хандив нь демо. Бодит төлбөр хийгдэхгүй.
