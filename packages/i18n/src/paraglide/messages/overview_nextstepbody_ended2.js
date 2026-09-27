/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Nextstepbody_Ended2Inputs */

const en_overview_nextstepbody_ended2 = /** @type {(inputs: Overview_Nextstepbody_Ended2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Active: end the competition when scoring is over.`)
};

const pt_overview_nextstepbody_ended2 = /** @type {(inputs: Overview_Nextstepbody_Ended2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ativa: termina a competição quando a pontuação acabar.`)
};

/**
* | output |
* | --- |
* | "Active: end the competition when scoring is over." |
*
* @param {Overview_Nextstepbody_Ended2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_nextstepbody_ended2 = /** @type {((inputs?: Overview_Nextstepbody_Ended2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Nextstepbody_Ended2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_nextstepbody_ended2(inputs)
	return en_overview_nextstepbody_ended2(inputs)
});
export { overview_nextstepbody_ended2 as "overview.nextStepBody.ended" }