/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Nextstepbody_Active2Inputs */

const en_overview_nextstepbody_active2 = /** @type {(inputs: Overview_Nextstepbody_Active2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registration: start the competition when the Teams are set.`)
};

const pt_overview_nextstepbody_active2 = /** @type {(inputs: Overview_Nextstepbody_Active2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Inscrições: começa a competição quando as Equipas estiverem formadas.`)
};

/**
* | output |
* | --- |
* | "Registration: start the competition when the Teams are set." |
*
* @param {Overview_Nextstepbody_Active2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_nextstepbody_active2 = /** @type {((inputs?: Overview_Nextstepbody_Active2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Nextstepbody_Active2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_nextstepbody_active2(inputs)
	return en_overview_nextstepbody_active2(inputs)
});
export { overview_nextstepbody_active2 as "overview.nextStepBody.active" }