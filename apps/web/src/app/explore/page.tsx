import { Header } from '../../components/Header';
import { AuthGate } from '../../components/AuthGate';
import { DestinationExplorer } from '../../components/DestinationExplorer';

export default function ExplorePage() {
  return <><Header/><AuthGate><main className="explore-page"><DestinationExplorer/></main></AuthGate><footer><span>Trip Planner · Europa în ritmul tău</span></footer></>;
}
