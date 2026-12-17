import {usePerformance} from './use-performance.js';
export default function PerformanceStillSource({srcSet,spinnerProtected=false,media='(prefers-reduced-motion: reduce)'}) {
 const profile=usePerformance();
 return <source media={spinnerProtected?media:profile.reduceEffects?'all':media} srcSet={srcSet}/>;
}
