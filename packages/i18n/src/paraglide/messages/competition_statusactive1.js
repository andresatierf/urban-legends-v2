/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Statusactive1Inputs */

const en_competition_statusactive1 = /** @type {(inputs: Competition_Statusactive1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`In progress`)
};

const pt_competition_statusactive1 = /** @type {(inputs: Competition_Statusactive1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`A decorrer`)
};

/**
* | output |
* | --- |
* | "In progress" |
*
* @param {Competition_Statusactive1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_statusactive1 = /** @type {((inputs?: Competition_Statusactive1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Statusactive1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_statusactive1(inputs)
	return en_competition_statusactive1(inputs)
});
export { competition_statusactive1 as "competition.statusActive" }