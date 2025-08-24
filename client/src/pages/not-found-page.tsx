export default function NotFoundPage() {
  return (
    <div className="grid-auto-rows grid-justify-center mx-auto grid min-h-dvh w-full max-w-3xl grid-cols-1 border-x pt-12.75">
      <section className="px-8 py-8">
        <h1 className="text-3xl font-bold">404: Page Not Found</h1>
        <p className="text-muted-foreground mt-2">
          Sorry, we couldn&apos;t find the page you were looking for.
        </p>
      </section>
    </div>
  )
}
