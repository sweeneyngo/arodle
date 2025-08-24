import { APP_NAME } from "@/constants/constants"

function NavigationBarMinimal() {
  return (
    <nav className="fixed inset-x-0 top-0 z-10">
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-between space-x-4">
          <div className="flex items-center space-x-4">
            <a href="/" className="text-2xl font-bold tracking-tighter">
              {APP_NAME}
            </a>
            <p>/auth</p>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default NavigationBarMinimal
