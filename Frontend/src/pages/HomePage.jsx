import UrlForm from "../components/UrlForm.jsx";

const HomePage = () => {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-center text-2xl font-bold text-slate-900">URL Shortener</h1>
        <p className="mb-6 text-center text-sm text-slate-600">
          Enter a long URL to shorten it.
        </p>
        <UrlForm />
      </div>
    </div>
  )
}

export default HomePage;