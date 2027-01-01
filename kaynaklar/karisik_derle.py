"""kaynaklar/<ders>/karisik.md dosyalarını karisik.json'a çevirir.

Satır biçimi (alanlar | ile ayrılır):
  D | doğru ifade | açıklama
  Y | yanlış ifade | açıklama
  B | içinde ___ geçen cümle | cevap / kabul edilen başka yazılış | açıklama
  E | yönerge | sol → sağ ; sol → sağ ; ...

Çalıştırma: PYTHONUTF8=1 python kaynaklar/karisik_derle.py
"""
import json
import sys
from pathlib import Path

DERSLER = ["matematik", "fen", "turkce", "sosyal", "ingilizce", "din", "bilisim"]
KOK = Path(__file__).parent


def derle(ders):
    konular = {k["id"] for k in json.loads((KOK / ders / f"{ders}.json").read_text(encoding="utf8"))["konular"]}
    sorular, konu, sira = [], None, 0
    for no, satir in enumerate((KOK / ders / "karisik.md").read_text(encoding="utf8").splitlines(), 1):
        yer = f"{ders}/karisik.md:{no}"
        if satir.startswith("## "):
            konu, sira = satir[3:].strip(), 0
            assert konu in konular, f"{yer}: bilinmeyen konu {konu}"
            konular.discard(konu)
            continue
        if not satir.strip() or satir.startswith("# "):
            continue
        alan = [a.strip() for a in satir.split("|")]
        assert konu and all(alan), f"{yer}: boş alan"
        sira += 1
        soru = {"id": f"{konu}-k-{sira:02d}", "konu": konu}
        if alan[0] in ("D", "Y"):
            assert len(alan) == 3, f"{yer}: 3 alan olmalı"
            soru |= {"tur": "dy", "s": alan[1], "a": "Doğru" if alan[0] == "D" else "Yanlış", "x": alan[2]}
        elif alan[0] == "B":
            assert len(alan) == 4 and alan[1].count("___") == 1, f"{yer}: 4 alan ve tek boşluk olmalı"
            soru |= {"tur": "bosluk", "s": alan[1], "a": [c.strip() for c in alan[2].split(" / ")], "x": alan[3]}
        elif alan[0] == "E":
            assert len(alan) == 3, f"{yer}: 3 alan olmalı"
            ciftler = [[p.strip() for p in c.split("→")] for c in alan[2].split(" ; ")]
            assert len(ciftler) >= 3 and all(len(c) == 2 and all(c) for c in ciftler), f"{yer}: çiftler hatalı"
            for yan in zip(*ciftler):
                assert len(set(yan)) == len(yan), f"{yer}: aynı seçenek iki kez"
            soru |= {"tur": "eslestirme", "s": alan[1], "c": ciftler}
        else:
            sys.exit(f"{yer}: bilinmeyen tür {alan[0]}")
        sorular.append(soru)
    assert not konular, f"{ders}: karışık sorusu olmayan konular {konular}"
    (KOK / ders / "karisik.json").write_text(
        json.dumps(sorular, ensure_ascii=False, indent=1) + "\n", encoding="utf8", newline="\n"
    )
    print(ders, len(sorular))


for d in DERSLER:
    derle(d)
