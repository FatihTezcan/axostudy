// PDF'teki görünmez işaretlerin (@@ad@@) hangi sayfada olduğunu yazar: "ad<TAB>sayfa"
import PDFKit
let doc = PDFDocument(url: URL(fileURLWithPath: CommandLine.arguments[1]))!
let re = try! NSRegularExpression(pattern: "@@([a-z0-9-]+)@@")
for i in 0..<doc.pageCount {
  let t = doc.page(at: i)?.string ?? ""
  for m in re.matches(in: t, range: NSRange(t.startIndex..., in: t)) {
    print("\((t as NSString).substring(with: m.range(at: 1)))\t\(i + 1)")
  }
}
