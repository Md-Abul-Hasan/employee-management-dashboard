// app/layout.jsx (or your main root layout file)

import { ConfigProvider, App as AntdApp } from 'antd';  // ← Import App as AntdApp

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ConfigProvider theme={{ /* your custom theme if any */ }}>
          <AntdApp>  {/* ← Wrap everything here */}
            {/* Your dashboard layout or children */}
            {children}
          </AntdApp>
        </ConfigProvider>
      </body>
    </html>
  );
}