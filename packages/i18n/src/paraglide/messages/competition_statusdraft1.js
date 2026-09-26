/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Statusdraft1Inputs */

const en_competition_statusdraft1 = /** @type {(inputs: Competition_Statusdraft1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Draft`)
};

const pt_competition_statusdraft1 = /** @type {(inputs: Competition_Statusdraft1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rascunho`)
};

/**
* | output |
* | --- |
* | "Draft" |
*
* @param {Competition_Statusdraft1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_statusdraft1 = /** @type {((inputs?: Competition_Statusdraft1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Statusdraft1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_statusdraft1(inputs)
	return en_competition_statusdraft1(inputs)
});
export { competition_statusdraft1 as "competition.statusDraft" }