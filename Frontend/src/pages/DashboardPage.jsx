import UrlForm from "../components/UrlForm.jsx";
import UserUrl from "../components/UserUrl.jsx";

const DashboardPage = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 px-4 py-10">
      <div className="mx-auto w-full max-w-4xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="mb-6 text-center text-2xl font-bold text-slate-900">Dashboard</h1>
        <UrlForm />
        <UserUrl />
      </div>
    </div>
  )
}

export default DashboardPage