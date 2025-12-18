import { SignUp } from "@clerk/nextjs"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center bg-muted/30 px-4 py-12">
        <SignUp forceRedirectUrl="/dashboard" />
      </main>
      <Footer />
    </div>
  )
}