import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { NotFoundPage } from "@/components/not-found";
import appCss from "../styles.css?url";

const APP_NAME = "The Chop Lab";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: APP_NAME },
      {
        name: "description",
        content:
          "Engineered custom chops, rollers, and studio tools. Your signature in clay — printed in PLA Matte for clean release.",
      },
      { name: "theme-color", content: "#F4ECDF" },
      {
        name: "google-site-verification",
        content: "KvI8PtifbJcCYT_jG0DeLXHg_lzk1hUjEq067abQkKg",
      },
    ],
    links: [
      { rel: "icon", type: "image/png", sizes: "32x32", href: "/logo-32.png" },
      { rel: "icon", type: "image/png", sizes: "16x16", href: "/logo-16.png" },
      { rel: "shortcut icon", href: "/favicon.ico" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,SOFT,WONK,wght@0,9..144,0..100,0..1,400;0,9..144,0..100,0..1,500;0,9..144,0..100,0..1,600;1,9..144,0..100,0..1,400;1,9..144,0..100,0..1,500&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap",
      },
      {
        // Open stand-ins for the Windows typefaces in the chop picker. The
        // text subset (uppercase, digits, a little punctuation) matches what
        // the stamp preview can show, so each face is a few KB and the
        // examples no longer collapse to one system fallback off Windows.
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Anton&family=Caladea:wght@700&family=Carlito:wght@700&family=Comic+Neue:wght@700&family=EB+Garamond:wght@600&family=Fira+Sans:wght@600&family=Gelasio:wght@600&family=Inconsolata:wght@600&family=Tinos:wght@700&text=ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789%20%26.%27-&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/logo-180.png" },
    ],
  }),
  notFoundComponent: NotFoundPage,
  component: RootDocument,
});

function RootDocument() {
  return (
    <html lang="en" className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="min-h-dvh bg-bg font-sans text-fg">
        <PreviewHostBridge />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-fg focus:shadow-lift"
        >
          Skip to content
        </a>
        <AuthProvider>
          <div className="flex min-h-dvh flex-col">
            <SiteHeader />
            <div id="main" tabIndex={-1} className="flex-1 outline-none">
              <Outlet />
            </div>
            <SiteFooter />
          </div>
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}
