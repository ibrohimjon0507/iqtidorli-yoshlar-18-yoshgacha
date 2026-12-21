import "@fontsource-variable/manrope";
import "./style.css";
export const metadata = {
  title: "Iqtidorga imkoniyat",
  description: "5–18 yoshli ishtirokchilar uchun to‘garaklar va arizalar",
  robots: { index: false },
};
export default function Layout({ children }) {
  return (
    <html lang="uz">
      <body>{children}</body>
    </html>
  );
}
