import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center">
      <section className="card-surface w-full text-center">
        <p className="text-[11px] font-semibold uppercase text-mu-red-soft">
          404
        </p>
        <h1 className="mt-3 text-2xl font-bold text-text-primary sm:text-3xl">
          요청하신 페이지를 찾을 수 없습니다
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-text-secondary sm:text-base">
          주소가 잘못되었거나, 더 이상 제공되지 않는 페이지입니다. 홈으로 돌아가서 경기
          일정과 뉴스를 다시 확인해 보세요.
        </p>
        <Link
          href="/"
          className="primary-cta mt-6 inline-flex rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          홈으로 돌아가기
        </Link>
      </section>
    </div>
  );
}
