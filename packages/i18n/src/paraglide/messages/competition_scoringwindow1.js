/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ start: NonNullable<unknown>, end: NonNullable<unknown> }} Competition_Scoringwindow1Inputs */

const en_competition_scoringwindow1 = /** @type {(inputs: Competition_Scoringwindow1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Scoring: ${i?.start} – ${i?.end}`)
};

const pt_competition_scoringwindow1 = /** @type {(inputs: Competition_Scoringwindow1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Pontuação: ${i?.start} – ${i?.end}`)
};

/**
* | output |
* | --- |
* | "Scoring: {start} – {end}" |
*
* @param {Competition_Scoringwindow1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_scoringwindow1 = /** @type {((inputs: Competition_Scoringwindow1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Scoringwindow1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_scoringwindow1(inputs)
	return en_competition_scoringwindow1(inputs)
});
export { competition_scoringwindow1 as "competition.scoringWindow" }