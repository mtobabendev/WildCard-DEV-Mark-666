import {usePerformance} from './use-performance.js';
export default function PerformanceStillSource({srcSet,media='(prefers-reduced-motion: reduce)'}) {
 const profile=usePerformance();
 return <source media={profile.reduceEffects?'all':media} srcSet={srcSet}/>;
}
