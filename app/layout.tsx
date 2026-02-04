import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Memoir",
  description: "세상에 단 하나뿐인 기록, 엄마의 향기",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/ridibatang@1.0.0/web-fonts/RIDIBatang.css"
        />
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
