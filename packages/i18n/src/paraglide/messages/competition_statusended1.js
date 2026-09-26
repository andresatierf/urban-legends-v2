/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Statusended1Inputs */

const en_competition_statusended1 = /** @type {(inputs: Competition_Statusended1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ended`)
};

const pt_competition_statusended1 = /** @type {(inputs: Competition_Statusended1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Terminada`)
};

/**
* | output |
* | --- |
* | "Ended" |
*
* @param {Competition_Statusended1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_statusended1 = /** @type {((inputs?: Competition_Statusended1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Statusended1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_statusended1(inputs)
	return en_competition_statusended1(inputs)
});
export { competition_statusended1 as "competition.statusEnded" }