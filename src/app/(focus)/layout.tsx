import { Logo } from "@/components/brand/logo";

export default function FocusLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="container-page flex h-16 items-center">
        <Logo />
      </header>
      <main id="contenu" className="mx-auto w-full max-w-2xl flex-1 px-4 pt-4 pb-16">
        {children}
      </main>
    </div>
  );
}
