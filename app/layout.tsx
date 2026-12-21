import "./globals.css";
export const metadata = {
  title: "VoiceLens | AssemblyAI support demo",
  description:
    "Independent guide to AssemblyAI speech APIs by Ayodele Aransiola.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
