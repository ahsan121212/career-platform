export default function Loading() {
    return (
        <div className="min-h-screen bg-slate-50">
            <div className="mx-auto max-w-7xl animate-pulse px-4 py-10">
                <div className="mb-8 h-8 w-56 rounded bg-slate-200" />
                <div className="mb-6 h-32 rounded-xl bg-white" />
                <div className="h-64 rounded-xl bg-white" />
            </div>
        </div>
    );
}