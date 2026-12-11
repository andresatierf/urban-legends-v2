/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_CurrentInputs */

const en_competition_current = /** @type {(inputs: Competition_CurrentInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Current`)
};

const pt_competition_current = /** @type {(inputs: Competition_CurrentInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Atual`)
};

/**
* | output |
* | --- |
* | "Current" |
*
* @param {Competition_CurrentInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_current = /** @type {((inputs?: Competition_CurrentInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_CurrentInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_current(inputs)
	return en_competition_current(inputs)
});
export { competition_current as "competition.current" }