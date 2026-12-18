import { Suspense } from 'react';
import Home from '@/components/home/Home';
import Entry from '@/components/home/Entry';
export default function Page() {
  return <Suspense fallback={<Home query="" category="all" year="all" pieces="all" sort="year-desc" snapshot/>}><Entry/></Suspense>;
}
