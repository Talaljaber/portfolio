import '../../styles/visuals.css'

import Activepieces from './Activepieces.jsx'
import CampusPulse from './CampusPulse.jsx'
import DineLink from './DineLink.jsx'
import Eltizamati from './Eltizamati.jsx'
import Generic from './Generic.jsx'
import HydroSense from './HydroSense.jsx'
import Mawa3eed from './Mawa3eed.jsx'
import MedModelle from './MedModelle.jsx'
import OnboardingAcademy from './OnboardingAcademy.jsx'
import VibeSafe from './VibeSafe.jsx'

const VISUALS = new Map([
  ['activepieces', Activepieces],
  ['campuspulse', CampusPulse],
  ['dinelink', DineLink],
  ['eltizamati', Eltizamati],
  ['hydrosense', HydroSense],
  ['mawa3eed', Mawa3eed],
  ['medmodelle', MedModelle],
  ['onboarding-academy', OnboardingAcademy],
  ['vibesafe', VibeSafe],
])

/** The picture for one project, 16:10 and as wide as its container. An unknown id gets a quiet pattern. */
export default function ProjectVisual({ id }) {
  const Visual = VISUALS.get(id)
  return Visual ? <Visual /> : <Generic id={id} />
}
