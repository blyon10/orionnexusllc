import { sizeGuide } from "@/config/commerce";
import { Breadcrumbs, Container } from "@/components/ui/container";

export default function SizeGuidePage() {
  return (
    <Container className="py-10">
      <Breadcrumbs items={[{ href: "/", label: "Home" }, { label: "Size guide" }]} />
      <h1 className="mt-6 font-display text-5xl">{sizeGuide.title}</h1>
      <p className="mt-4 max-w-2xl text-sm text-ink-soft">{sizeGuide.note}</p>
      <table className="mt-8 w-full max-w-2xl text-left text-sm">
        <thead>
          <tr className="border-b border-line">
            <th className="py-3">Size</th>
            <th>Chest</th>
            <th>Length</th>
            <th>Sleeve</th>
          </tr>
        </thead>
        <tbody>
          {sizeGuide.rows.map((row) => (
            <tr key={row.size} className="border-b border-line">
              <td className="py-3">{row.size}</td>
              <td>{row.chest}</td>
              <td>{row.length}</td>
              <td>{row.sleeve}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Container>
  );
}
