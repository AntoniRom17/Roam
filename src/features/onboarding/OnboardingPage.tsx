import { useState } from 'react';
import { ArrowRight, CloudOff, Compass, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { usePreferences } from '../../app/AppProviders';

const slides = [
  { icon: Compass, kicker: 'Roam', title: 'Every trip, in one place.', body: 'Plans, places, confirmations, packing, and memories—ready when the moment arrives.' },
  { icon: CloudOff, kicker: 'Built for the road', title: 'Plan it. Pack it. Use it offline.', body: 'Everything important remains available in airplane mode after Roam has loaded once.' },
  { icon: ShieldCheck, kicker: 'Private by design', title: 'Your trips stay on this device.', body: 'No account required. Export a backup whenever you want a portable copy.' },
];

export function OnboardingPage() {
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();
  const { updatePreferences } = usePreferences();
  const slide = (slides[index] ?? slides[0])!;
  const finish = () => { updatePreferences({ onboardingComplete: true }); void navigate('/trips/new', { replace: true }); };
  return <div className="onboarding page"><button className="onboarding__skip" onClick={() => { updatePreferences({ onboardingComplete: true }); void navigate('/today', { replace: true }); }}>Skip</button><div className="onboarding__mark"><slide.icon size={34} strokeWidth={1.6} /></div><div className="onboarding__copy"><p className="eyebrow">{slide.kicker}</p><h1>{slide.title}</h1><p>{slide.body}</p></div><div className="onboarding__footer"><div className="onboarding__dots" aria-label={`Step ${index + 1} of ${slides.length}`}>{slides.map((_, dot) => <span key={dot} className={dot === index ? 'is-active' : ''} />)}</div>{index === slides.length - 1 ? <Button onClick={finish}>Create your first trip <ArrowRight size={18} /></Button> : <Button onClick={() => setIndex(index + 1)}>Continue <ArrowRight size={18} /></Button>}</div></div>;
}
