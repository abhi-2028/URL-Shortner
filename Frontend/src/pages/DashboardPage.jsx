import UrlForm from "../components/UrlForm.jsx";
import UserUrl from "../components/UserUrl.jsx";

const DashboardPage = () => {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 px-3 py-5 sm:px-4 sm:py-8 md:py-10">
      <div className="mx-auto w-full max-w-4xl rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 md:p-8">
        <h1 className="mb-5 text-center text-xl font-bold text-slate-900 sm:mb-6 sm:text-2xl">
          Dashboard
        </h1>
        <UrlForm />
        <UserUrl />
      </div>
    </div>
  );
};

export default DashboardPage;
