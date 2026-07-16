import { Providers } from "./providers";

export const metadata = {
  title: "Confidential Freelance Payments",
  description: "Privacy-preserving freelance escrow on Avalanche (eERC)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
