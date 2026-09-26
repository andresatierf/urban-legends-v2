/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Roleholder1Inputs */

const en_competition_roleholder1 = /** @type {(inputs: Competition_Roleholder1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You help run this competition. Manage it on the web.`)
};

const pt_competition_roleholder1 = /** @type {(inputs: Competition_Roleholder1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ajudas a gerir esta competição. Gere-a na web.`)
};

/**
* | output |
* | --- |
* | "You help run this competition. Manage it on the web." |
*
* @param {Competition_Roleholder1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_roleholder1 = /** @type {((inputs?: Competition_Roleholder1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Roleholder1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_roleholder1(inputs)
	return en_competition_roleholder1(inputs)
});
export { competition_roleholder1 as "competition.roleHolder" }