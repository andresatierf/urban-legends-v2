/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Overview_Nextstepbody_Registration2Inputs */

const en_overview_nextstepbody_registration2 = /** @type {(inputs: Overview_Nextstepbody_Registration2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Draft: open registration when the details are ready.`)
};

const pt_overview_nextstepbody_registration2 = /** @type {(inputs: Overview_Nextstepbody_Registration2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rascunho: abre as inscrições quando os detalhes estiverem prontos.`)
};

/**
* | output |
* | --- |
* | "Draft: open registration when the details are ready." |
*
* @param {Overview_Nextstepbody_Registration2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const overview_nextstepbody_registration2 = /** @type {((inputs?: Overview_Nextstepbody_Registration2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Overview_Nextstepbody_Registration2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_overview_nextstepbody_registration2(inputs)
	return en_overview_nextstepbody_registration2(inputs)
});
export { overview_nextstepbody_registration2 as "overview.nextStepBody.registration" }