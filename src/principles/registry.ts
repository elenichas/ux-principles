import { progressiveDisclosure } from "./01-progressive-disclosure"
import { printDialog } from "./01b-print-dialog"
import { systemStatus } from "./02-system-status"
import { autosave } from "./02b-autosave"
import { hicksLaw } from "./03-hicks-law"
import { cookieConsent } from "./03b-cookie-consent"
import { fittsLaw } from "./04-fitts-law"
import { mobileNav } from "./04b-mobile-nav"
import { errorPrevention } from "./05-error-prevention"
import { forgottenAttachment } from "./05b-forgotten-attachment"
import { recognitionOverRecall } from "./06-recognition-recall"
import { searchSuggestions } from "./06b-search-suggestions"
import { visualHierarchy } from "./07-visual-hierarchy"
import { checkoutPage } from "./07b-checkout-page"
import { undo } from "./08-undo"
import { undoSend } from "./08b-undo-send"
import { proximity } from "./09-proximity"
import { productGrid } from "./09b-product-grid"
import { perceivedPerformance } from "./10-perceived-performance"
import { optimisticLike } from "./10b-optimistic-like"
import type { Principle } from "./types"

/**
 * Each principle has one or more before/after examples. Add an example here and it appears
 * on the canvas (next to its siblings), in the sidebar and in the minimap.
 */
export const principles: Principle[] = [
  { id: "progressive-disclosure", title: "Progressive Disclosure", examples: [progressiveDisclosure, printDialog] },
  { id: "system-status", title: "Visibility of System Status", examples: [systemStatus, autosave] },
  { id: "hicks-law", title: "Hick's Law", examples: [hicksLaw, cookieConsent] },
  { id: "fitts-law", title: "Fitts's Law", examples: [fittsLaw, mobileNav] },
  { id: "error-prevention", title: "Error Prevention", examples: [errorPrevention, forgottenAttachment] },
  { id: "recognition-over-recall", title: "Recognition over Recall", examples: [recognitionOverRecall, searchSuggestions] },
  { id: "visual-hierarchy", title: "Visual Hierarchy", examples: [visualHierarchy, checkoutPage] },
  { id: "undo", title: "Forgiveness: Undo over Confirm", examples: [undo, undoSend] },
  { id: "proximity", title: "Gestalt: Proximity", examples: [proximity, productGrid] },
  { id: "perceived-performance", title: "Perceived Performance", examples: [perceivedPerformance, optimisticLike] },
]
