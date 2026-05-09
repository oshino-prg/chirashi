export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-50 p-8 text-zinc-900">
      <h1 className="text-2xl font-semibold tracking-tight">chirashi</h1>
      <p className="max-w-md text-center text-zinc-600">
        小売向けチラシに近いビジュアルを、商品一覧から素早く生成する MVP 用の Web
        シェルです。生成フローは今後ここに追加します。
      </p>
    </main>
  );
}
